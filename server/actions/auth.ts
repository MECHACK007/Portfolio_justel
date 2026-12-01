"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNull, ne } from "drizzle-orm";
import { changeSchema, emailSchema, resetSchema } from "@/server/validators/auth";
import { getDb, t } from "@/server/db";
import { audit } from "@/server/services/audit";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { createSession, destroySession, requirePending } from "@/server/auth/session";
import { checkTotp, newBackupCodes, normalizeBackup } from "@/server/auth/totp";
import { constantTime, isBlocked, recordAttempt } from "@/server/auth/throttle";
import { randomToken, sha256 } from "@/server/security/crypto";
import { verifyAnonymousCsrf, verifySessionCsrf } from "@/server/security/csrf";
import { assertSameOrigin, currentIp } from "@/server/security/request";
import { takeNextPath } from "@/server/auth/next";
import { rateLimited } from "@/server/security/ratelimit";
import { esc, transporter } from "@/server/mail/mailer";
import { siteBase } from "@/server/services/cv-requests";
import { emailButton, emailLayout, logoAttachment } from "@/server/mail/template";
import { guard, run, type State } from "./guard";

const BAD_LOGIN = "Email ou mot de passe incorrect.";
const BLOCKED = "Trop de tentatives. Réessayez dans 15 minutes.";
const STALE = "Session du formulaire expirée. Rechargez la page.";

export async function login(_p: State, fd: FormData): Promise<State> {
  await assertSameOrigin();
  if (!verifyAnonymousCsrf("login", fd.get("csrf"))) return { error: STALE };
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 255);
  const password = String(fd.get("password") ?? "").slice(0, 200);
  const ip = await currentIp();
  let dest: string | null = null;
  const out = await constantTime(600, async (): Promise<State> => {
    try {
      if (await isBlocked(ip, email)) return { error: BLOCKED };
      const db = getDb();
      const [admin] = await db.select().from(t.admins).where(eq(t.admins.email, email)).limit(1);
      const ok = await verifyPassword(password, admin?.passwordHash);
      await recordAttempt(ip, email, ok);
      if (!ok || !admin) {
        await audit(admin?.id ?? null, "login_echec", email, ip);
        return { error: BAD_LOGIN };
      }
      await createSession(admin.id, false);
      dest = admin.totpEnabled ? "/admin/2fa" : "/admin/2fa/setup";
      return {};
    } catch (e) {
      console.error("[login]", e instanceof Error ? e.message : e);
      return { error: "Service momentanément indisponible." };
    }
  });
  if (dest) redirect(dest);
  return out;
}

export async function verify2fa(_p: State, fd: FormData): Promise<State> {
  await assertSameOrigin();
  const s = await requirePending();
  if (!verifySessionCsrf(s.id, fd.get("csrf"))) return { error: STALE };
  if (s.twofaDone) redirect("/admin");
  if (!s.admin.totpEnabled || !s.admin.totpSecret) redirect("/admin/2fa/setup");
  const secret = s.admin.totpSecret;
  const ip = await currentIp();
  const code = String(fd.get("code") ?? "").trim().slice(0, 20);
  let success = false;
  const out = await constantTime(500, async (): Promise<State> => {
    if (await isBlocked(ip, s.admin.email)) return { error: BLOCKED };
    const db = getDb();
    let ok = checkTotp(secret, code.replace(/\s/g, ""));
    if (!ok) {
      // Code de secours : usage unique, consommé de façon atomique
      const [r] = await db
        .update(t.adminBackupCodes)
        .set({ usedAt: new Date() })
        .where(and(eq(t.adminBackupCodes.adminId, s.admin.id), eq(t.adminBackupCodes.codeHash, sha256(normalizeBackup(code))), isNull(t.adminBackupCodes.usedAt)));
      ok = r.affectedRows === 1;
      if (ok) await audit(s.admin.id, "code_secours_utilise", "", ip);
    }
    await recordAttempt(ip, s.admin.email, ok);
    if (!ok) {
      await audit(s.admin.id, "2fa_echec", "", ip);
      return { error: "Code incorrect." };
    }
    await db.delete(t.sessions).where(eq(t.sessions.id, s.id));
    await createSession(s.admin.id, true); // rotation du jeton
    await audit(s.admin.id, "connexion", "", ip);
    success = true;
    return {};
  });
  if (success) redirect(await takeNextPath());
  return out;
}

/** Première activation (ou reconfiguration) de la 2FA : le secret affiché est validé par un code. */
export async function setup2fa(_p: State, fd: FormData): Promise<State> {
  await assertSameOrigin();
  const s = await requirePending();
  if (!verifySessionCsrf(s.id, fd.get("csrf"))) return { error: STALE };
  if (s.admin.totpEnabled) return { error: "La 2FA est déjà activée." };
  if (!s.admin.totpSecret) return { error: "Rechargez la page pour générer un secret." };
  const ip = await currentIp();
  if (await isBlocked(ip, s.admin.email)) return { error: BLOCKED };
  const ok = checkTotp(s.admin.totpSecret, String(fd.get("code") ?? "").replace(/\s/g, ""));
  await recordAttempt(ip, s.admin.email, ok);
  if (!ok) return { error: "Code incorrect. Vérifiez l'heure de votre téléphone." };
  const db = getDb();
  const { plain, hashes } = newBackupCodes();
  await db.update(t.admins).set({ totpEnabled: true }).where(eq(t.admins.id, s.admin.id));
  await db.delete(t.adminBackupCodes).where(eq(t.adminBackupCodes.adminId, s.admin.id));
  await db.insert(t.adminBackupCodes).values(hashes.map((codeHash) => ({ adminId: s.admin.id, codeHash })));
  await db.delete(t.sessions).where(eq(t.sessions.id, s.id));
  await createSession(s.admin.id, true);
  await audit(s.admin.id, "2fa_activee", "", ip);
  return { ok: "2FA activée.", codes: plain };
}

export async function logout(fd: FormData) {
  await assertSameOrigin();
  const s = await requirePending();
  if (verifySessionCsrf(s.id, fd.get("csrf"))) {
    await audit(s.admin.id, "deconnexion", "", await currentIp());
    await destroySession();
  }
  redirect("/admin/login");
}

/** Mot de passe oublié : réponse identique que le compte existe ou non. */
export async function forgotPassword(_p: State, fd: FormData): Promise<State> {
  await assertSameOrigin();
  if (!verifyAnonymousCsrf("forgot", fd.get("csrf"))) return { error: STALE };
  const ip = await currentIp();
  const done: State = { ok: "Si ce compte existe, un email de réinitialisation vient d'être envoyé (valable 30 minutes)." };
  if (await rateLimited("reset", ip, 5, 3600_000)) return { error: "Trop de demandes. Réessayez plus tard." };
  const email = emailSchema.safeParse(fd.get("email"));
  if (!email.success) return done;
  return constantTime(800, async () => {
    try {
      const db = getDb();
      const [admin] = await db.select().from(t.admins).where(eq(t.admins.email, email.data)).limit(1);
      if (admin && !(await rateLimited("reset-mail", email.data, 3, 3600_000))) {
        const token = randomToken();
        await db.insert(t.passwordResets).values({ adminId: admin.id, tokenHash: sha256(token), expireLe: new Date(Date.now() + 30 * 60_000) });
        const link = `${siteBase()}/admin/reinitialiser/${token}`;
        await transporter().sendMail({
          from: process.env.MAIL_FROM!,
          to: admin.email,
          subject: "Réinitialisation du mot de passe — espace admin",
          text: `Pour choisir un nouveau mot de passe (lien valable 30 minutes, usage unique) :\n${link}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet email.`,
          html: emailLayout({
            preheader: "Choisissez un nouveau mot de passe (lien valable 30 minutes).",
            eyebrow: "Espace admin",
            title: "Nouveau mot de passe",
            body: `<p style="margin:0 0 6px">Vous avez demandé à réinitialiser votre mot de passe.</p>
              <p style="margin:0">Ce lien est valable <strong>30 minutes</strong> et ne peut servir <strong>qu'une seule fois</strong>.</p>
              ${emailButton(link, "Choisir un nouveau mot de passe")}`,
            note: "Vous n'êtes pas à l'origine de cette demande ? Ignorez simplement cet e-mail : votre mot de passe reste inchangé.",
          }),
          attachments: [logoAttachment],
        });
        await audit(admin.id, "reinitialisation_demandee", "", ip);
      }
    } catch (e) {
      console.error("[forgot]", e instanceof Error ? e.message : e);
    }
    return done;
  });
}

export async function resetPassword(_p: State, fd: FormData): Promise<State> {
  await assertSameOrigin();
  if (!verifyAnonymousCsrf("reset", fd.get("csrf"))) return { error: STALE };
  const ip = await currentIp();
  if (await rateLimited("reset-use", ip, 10, 3600_000)) return { error: "Trop de tentatives. Réessayez plus tard." };
  const parsed = resetSchema.safeParse({ password: fd.get("password"), confirm: fd.get("confirm") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const token = String(fd.get("token") ?? "").slice(0, 100);
  const db = getDb();
  const [row] = await db.select().from(t.passwordResets).where(eq(t.passwordResets.tokenHash, sha256(token))).limit(1);
  const invalid = { error: "Lien invalide ou expiré. Refaites une demande." };
  if (!row || row.utiliseLe || row.expireLe.getTime() < Date.now()) return invalid;
  // Consommation atomique du jeton (usage unique)
  const [upd] = await db.update(t.passwordResets).set({ utiliseLe: new Date() }).where(and(eq(t.passwordResets.id, row.id), isNull(t.passwordResets.utiliseLe)));
  if (upd.affectedRows !== 1) return invalid;
  await db.update(t.admins).set({ passwordHash: await hashPassword(parsed.data.password) }).where(eq(t.admins.id, row.adminId));
  await db.delete(t.sessions).where(eq(t.sessions.adminId, row.adminId)); // toutes les sessions sont fermées
  await audit(row.adminId, "mot_de_passe_reinitialise", "", ip);
  redirect("/admin/login?reset=1");
}

export async function changePassword(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const parsed = changeSchema.safeParse({ current: fd.get("current"), password: fd.get("password"), confirm: fd.get("confirm") });
    if (!parsed.success) return { error: parsed.error.issues[0].message };
    if (!(await verifyPassword(parsed.data.current, s.admin.passwordHash))) return { error: "Mot de passe actuel incorrect." };
    const db = getDb();
    await db.update(t.admins).set({ passwordHash: await hashPassword(parsed.data.password) }).where(eq(t.admins.id, s.admin.id));
    await db.delete(t.sessions).where(and(eq(t.sessions.adminId, s.admin.id), ne(t.sessions.id, s.id))); // autres appareils déconnectés
    await audit(s.admin.id, "mot_de_passe_change", "", ip);
    revalidatePath("/admin/reglages");
    return { ok: "Mot de passe modifié. Les autres sessions ont été fermées." };
  });
}

/** Ferme toutes les sessions sauf celle de cet appareil. */
export async function logoutOtherSessions(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    await getDb().delete(t.sessions).where(and(eq(t.sessions.adminId, s.admin.id), ne(t.sessions.id, s.id)));
    await audit(s.admin.id, "deconnexion_autres", "", ip);
    revalidatePath("/admin/reglages");
    return { ok: "Les autres appareils ont été déconnectés." };
  });
}

export async function regenerateBackupCodes(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    if (!(await verifyPassword(String(fd.get("current") ?? ""), s.admin.passwordHash))) return { error: "Mot de passe incorrect." };
    const { plain, hashes } = newBackupCodes();
    const db = getDb();
    await db.delete(t.adminBackupCodes).where(eq(t.adminBackupCodes.adminId, s.admin.id));
    await db.insert(t.adminBackupCodes).values(hashes.map((codeHash) => ({ adminId: s.admin.id, codeHash })));
    await audit(s.admin.id, "codes_secours_regeneres", "", ip);
    revalidatePath("/admin/reglages");
    return { ok: "Nouveaux codes générés. Les anciens ne fonctionnent plus.", codes: plain };
  });
}

/** Reconfigure la 2FA (nouveau téléphone) : exige le mot de passe, invalide l'ancien secret et les codes de secours. */
export async function reconfigure2fa(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    if (!(await verifyPassword(String(fd.get("current") ?? ""), s.admin.passwordHash))) return { error: "Mot de passe incorrect." };
    const db = getDb();
    await db.update(t.admins).set({ totpEnabled: false, totpSecret: null }).where(eq(t.admins.id, s.admin.id));
    await db.delete(t.adminBackupCodes).where(eq(t.adminBackupCodes.adminId, s.admin.id));
    await audit(s.admin.id, "2fa_reinitialisee", "", ip);
    redirect("/admin/2fa/setup");
  });
}
