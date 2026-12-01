import "server-only";
import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb, t } from "@/server/db";
import { randomToken, sha256 } from "@/server/security/crypto";
import { esc, transporter } from "@/server/mail/mailer";
import { C, emailButton, emailLayout, infoRow, logoAttachment, quoteBox } from "@/server/mail/template";

export { cvRequestSchema } from "@/shared/schemas/cv";
import type { CvRequestInput } from "@/shared/schemas/cv";

export const siteBase = () => (process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const ttlHours = () => Math.max(1, Number(process.env.CV_LINK_TTL_HOURS ?? 48) || 48);
export const STATUT_LABEL = { en_attente: "En attente", autorisee: "Autorisée", refusee: "Refusée", revoquee: "Révoquée" } as const;

/** Enregistre la demande (en attente) et prévient Do-Justel : la décision se prend dans l'admin. */
export async function createCvRequest(d: CvRequestInput) {
  const db = getDb();
  // Une seule demande en attente par adresse : pas de doublon, réponse identique côté visiteur
  const [dup] = await db
    .select({ id: t.cvRequests.id })
    .from(t.cvRequests)
    .where(and(eq(t.cvRequests.email, d.email), eq(t.cvRequests.statut, "en_attente")))
    .limit(1);
  if (dup) return;
  const [res] = await db.insert(t.cvRequests).values({ nom: d.nom, email: d.email, organisation: d.organisation ?? "", motif: d.motif });
  const link = `${siteBase()}/admin/cv/${res.insertId}`;
  try {
    await transporter().sendMail({
      from: process.env.MAIL_FROM!,
      to: process.env.MAIL_TO!,
      replyTo: d.email,
      subject: `[Portfolio] Demande de CV — ${d.nom}`,
      text: `Demande de CV\n\nNom : ${d.nom}\nEmail : ${d.email}\nOrganisation : ${d.organisation || "—"}\nMotif : ${d.motif}\n\nDécider : ${link}`,
      html: emailLayout({
        preheader: `${d.nom} demande votre CV : ${d.motif.slice(0, 90)}`,
        eyebrow: "Demande de CV",
        title: "Quelqu'un souhaite votre CV",
        body: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px">
            ${infoRow("Nom", `<strong>${esc(d.nom)}</strong>`)}
            ${infoRow("E-mail", `<a href="mailto:${esc(d.email)}" style="color:${C.magenta};text-decoration:none;font-weight:600">${esc(d.email)}</a>`)}
            ${infoRow("Organisation", esc(d.organisation || "—"))}
          </table>
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:${C.muted}">Motif de la demande</p>
          ${quoteBox(d.motif)}
          ${emailButton(link, "Examiner la demande")}`,
        note: "Connexion à l'espace admin requise. Vous choisissez d'autoriser ou de refuser : le demandeur ne reçoit un lien qu'après votre accord.",
      }),
      attachments: [logoAttachment],
    });
  } catch (e) {
    console.error("[cv] email admin non envoyé :", e instanceof Error ? e.message : e); // la demande reste visible dans l'admin
  }

  // Confirmation de réception au demandeur (indépendante de l'e-mail ci-dessus : l'un ne bloque pas l'autre)
  try {
    const prenom = d.nom.trim().split(/\s+/)[0];
    await transporter().sendMail({
      from: process.env.MAIL_FROM!,
      to: d.email,
      subject: "Votre demande de CV a bien été reçue — Do-Justel PIANDA",
      text: `Bonjour ${d.nom},\n\nVotre demande de CV a bien été reçue. Je l'examine et je vous réponds rapidement : si elle est acceptée, vous recevrez par e-mail un lien de téléchargement personnel (valable ${ttlHours()} h, utilisable une seule fois).\n\nDo-Justel PIANDA`,
      html: emailLayout({
        preheader: "Votre demande est bien arrivée. Réponse très bientôt.",
        eyebrow: "Demande reçue",
        title: `Merci ${prenom} !`,
        body: `<p style="margin:0 0 16px">Votre demande de CV est bien arrivée jusqu'à moi.</p>
          <p style="margin:0 0 16px">Je l'examine avec attention. <strong>Si elle est acceptée, vous recevrez un deuxième e-mail</strong> contenant votre lien de téléchargement personnel.</p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:22px 0 4px">
            ${infoRow("Valable", `<strong>${ttlHours()} heures</strong> après l'envoi du lien`)}
            ${infoRow("Utilisation", "Une seule fois, pour vous seul·e")}
          </table>
          <p style="margin:22px 0 10px;font-size:12px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:${C.muted}">Rappel de votre demande</p>
          ${quoteBox(d.motif)}
          <p style="margin:26px 0 0">À très bientôt,<br><strong style="color:${C.plum}">Do-Justel PIANDA</strong></p>`,
        note: "Vous n'êtes pas à l'origine de cette demande ? Ignorez simplement cet e-mail : aucun lien ne vous sera envoyé sans mon accord.",
      }),
      attachments: [logoAttachment],
    });
  } catch (e) {
    console.error("[cv] confirmation au demandeur non envoyée :", e instanceof Error ? e.message : e);
  }
}

/** Autorise : jeton aléatoire (32 octets) stocké haché, usage unique, expirant ; lien envoyé au demandeur. */
export async function authorizeCvRequest(id: number): Promise<{ email: string } | false> {
  const db = getDb();
  const [r] = await db.select().from(t.cvRequests).where(eq(t.cvRequests.id, id)).limit(1);
  if (!r || (r.statut !== "en_attente" && r.statut !== "refusee" && r.statut !== "revoquee")) return false;
  const token = randomToken();
  const hours = ttlHours();
  await db
    .update(t.cvRequests)
    .set({ statut: "autorisee", tokenHash: sha256(token), expireLe: new Date(Date.now() + hours * 3600_000), utiliseLe: null, decidedAt: new Date() })
    .where(eq(t.cvRequests.id, id));
  const link = `${siteBase()}/cv/telecharger/${token}`;
  try {
    await transporter().sendMail({
      from: process.env.MAIL_FROM!,
      to: r.email,
      subject: "Votre demande de CV — Do-Justel PIANDA",
      text: `Bonjour ${r.nom},\n\nVotre demande a été acceptée. Téléchargez le CV ici (lien personnel, valable ${hours} h, utilisable une seule fois) :\n${link}\n\nDo-Justel PIANDA`,
      html: emailLayout({
        preheader: "Votre demande de CV a été acceptée : voici votre lien personnel.",
        eyebrow: "Demande acceptée",
        title: `Bonjour ${r.nom.split(" ")[0]},`,
        body: `<p style="margin:0 0 16px">J'ai le plaisir de vous confirmer que <strong>votre demande de CV a été acceptée</strong>.</p>
          <p style="margin:0 0 4px">Le lien ci-dessous est <strong>personnel</strong>, valable <strong>${hours} h</strong> et utilisable <strong>une seule fois</strong>.</p>
          ${emailButton(link, "Télécharger le CV")}
          <p style="margin:22px 0 0">Cordialement,<br><strong style="color:${C.plum}">Do-Justel PIANDA</strong></p>`,
        note: "Si le bouton ne s'ouvre pas, copiez cette adresse dans votre navigateur : " + esc(link),
      }),
      attachments: [logoAttachment],
    });
  } catch (e) {
    // Email non parti : on annule l'autorisation pour ne pas laisser un jeton que personne ne connaît
    await db.update(t.cvRequests).set({ statut: r.statut, tokenHash: null, expireLe: null }).where(eq(t.cvRequests.id, id));
    throw e;
  }
  return { email: r.email };
}

export async function setCvStatus(id: number, statut: "refusee" | "revoquee") {
  // Refuser ou révoquer invalide immédiatement tout jeton existant
  await getDb()
    .update(t.cvRequests)
    .set({ statut, tokenHash: null, expireLe: null, decidedAt: new Date() })
    .where(eq(t.cvRequests.id, id));
}

/** Le lien est-il encore utilisable ? (lecture seule : n'altère rien) */
export async function isCvTokenValid(token: string) {
  if (token.length > 100) return false;
  const [r] = await getDb()
    .select({ id: t.cvRequests.id })
    .from(t.cvRequests)
    .where(and(eq(t.cvRequests.tokenHash, sha256(token)), eq(t.cvRequests.statut, "autorisee"), isNull(t.cvRequests.utiliseLe), gt(t.cvRequests.expireLe, new Date())))
    .limit(1);
  return Boolean(r);
}

/** Consomme le jeton de façon atomique : un seul téléchargement possible, même en cas de requêtes simultanées. */
export async function consumeCvToken(token: string): Promise<boolean> {
  if (token.length > 100) return false;
  const [res] = await getDb()
    .update(t.cvRequests)
    .set({ utiliseLe: new Date() })
    .where(and(eq(t.cvRequests.tokenHash, sha256(token)), eq(t.cvRequests.statut, "autorisee"), isNull(t.cvRequests.utiliseLe), gt(t.cvRequests.expireLe, new Date())));
  return res.affectedRows === 1;
}

export type CvRequestRow = typeof t.cvRequests.$inferSelect;

export async function listCvRequests(limit = 200) {
  const { desc } = await import("drizzle-orm");
  return getDb().select().from(t.cvRequests).orderBy(desc(t.cvRequests.createdAt)).limit(limit);
}
export async function getCvRequest(id: number) {
  const [r] = await getDb().select().from(t.cvRequests).where(eq(t.cvRequests.id, id)).limit(1);
  return r ?? null;
}
/** Page publique de téléchargement : faux si la base est absente ou le lien invalide. */
export async function checkCvToken(token: string) {
  const { dbConfigured } = await import("@/server/db");
  return dbConfigured() && (await isCvTokenValid(token).catch(() => false));
}
