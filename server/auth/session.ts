import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, lt } from "drizzle-orm";
import { getDb, t } from "@/server/db";
import { randomToken, sha256 } from "@/server/security/crypto";
import { csrfForSession } from "@/server/security/csrf";
import { currentIp, currentUa } from "@/server/security/request";

/** Cookie __Host- : Secure, Path=/, sans Domain. Session serveur : 8 h d'inactivité, 7 jours maximum. */
export const COOKIE = "__Host-djp_admin";
const IDLE_MS = 8 * 3600_000;
const MAX_MS = 7 * 24 * 3600_000;
const PENDING_MS = 15 * 60_000; // étape 2FA à terminer en 15 min

export async function createSession(adminId: number, twofaDone: boolean) {
  const token = randomToken(); // rotation : un nouveau jeton à chaque étape d'authentification
  const now = Date.now();
  const expireLe = new Date(now + (twofaDone ? IDLE_MS : PENDING_MS));
  await getDb().insert(t.sessions).values({
    id: sha256(token),
    adminId,
    twofaDone,
    lastSeenAt: new Date(now),
    expireLe,
    ip: await currentIp(),
    userAgent: await currentUa(),
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor((twofaDone ? MAX_MS : PENDING_MS) / 1000),
  });
  if (Math.random() < 0.05) await getDb().delete(t.sessions).where(lt(t.sessions.expireLe, new Date()));
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await getDb().delete(t.sessions).where(eq(t.sessions.id, sha256(token)));
  jar.delete(COOKIE);
}

export const getSession = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const db = getDb();
  const id = sha256(token);
  const [row] = await db
    .select({ s: t.sessions, a: t.admins })
    .from(t.sessions)
    .innerJoin(t.admins, eq(t.admins.id, t.sessions.adminId))
    .where(eq(t.sessions.id, id))
    .limit(1);
  if (!row) return null;
  const now = Date.now();
  const absolute = row.s.createdAt.getTime() + MAX_MS;
  if (row.s.expireLe.getTime() < now || absolute < now) {
    await db.delete(t.sessions).where(eq(t.sessions.id, id));
    return null;
  }
  // Prolongation glissante (au plus une écriture par minute)
  if (row.s.twofaDone && now - row.s.lastSeenAt.getTime() > 60_000) {
    await db
      .update(t.sessions)
      .set({ lastSeenAt: new Date(now), expireLe: new Date(Math.min(now + IDLE_MS, absolute)) })
      .where(and(eq(t.sessions.id, id)));
  }
  return { id, admin: row.a, twofaDone: row.s.twofaDone, csrf: csrfForSession(id) };
});

/** Vérification serveur à refaire dans CHAQUE page, route API et action : session complète (mot de passe + 2FA). */
export async function requireAdmin() {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  if (!s.twofaDone || !s.admin.totpEnabled) redirect(s.admin.totpEnabled ? "/admin/2fa" : "/admin/2fa/setup");
  return s;
}
/** Session en cours d'authentification (mot de passe validé, 2FA à faire). */
export async function requirePending() {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  return s;
}
export async function adminOrNull() {
  const s = await getSession();
  return s && s.twofaDone && s.admin.totpEnabled ? s : null;
}
