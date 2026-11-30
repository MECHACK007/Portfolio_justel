import "server-only";
import { dbConfigured, getDb, t } from "@/server/db";

/**
 * Le journal est éphémère : chaque événement est conservé 72 h, puis effacé automatiquement.
 * Exception : les événements de sécurité (échecs de connexion / 2FA, changements de mot de passe ou de 2FA…) sont gardés 30 jours,
 * pour pouvoir retrouver une tentative suspecte.
 */
export const AUDIT_RETENTION_HOURS = 72;
export const AUDIT_SECURITY_RETENTION_DAYS = 30;
export const AUDIT_SECURITY_ACTIONS = [
  "login_echec",
  "2fa_echec",
  "2fa_activee",
  "2fa_reinitialisee",
  "code_secours_utilise",
  "codes_secours_regeneres",
  "mot_de_passe_change",
  "mot_de_passe_reinitialise",
  "reinitialisation_demandee",
  "deconnexion_autres",
];
let lastPurge = 0;

/** Efface les événements de plus de 72 h. Appelé à chaque écriture (au plus toutes les 10 min) et à chaque consultation. */
export async function purgeAudit(force = false) {
  if (!dbConfigured()) return;
  const now = Date.now();
  if (!force && now - lastPurge < 10 * 60_000) return;
  lastPurge = now;
  try {
    const { and, lt, notInArray } = await import("drizzle-orm");
    const db = getDb();
    // Événements ordinaires : 72 h
    await db.delete(t.auditLog).where(and(lt(t.auditLog.createdAt, new Date(now - AUDIT_RETENTION_HOURS * 3600_000)), notInArray(t.auditLog.action, AUDIT_SECURITY_ACTIONS)));
    // Événements de sécurité : 30 jours
    await db.delete(t.auditLog).where(lt(t.auditLog.createdAt, new Date(now - AUDIT_SECURITY_RETENTION_DAYS * 86400_000)));
  } catch (e) {
    console.error("[audit] purge impossible :", e instanceof Error ? e.message : e);
  }
}

/** Journal d'audit : ne doit jamais faire échouer l'action qu'il trace. */
export async function audit(adminId: number | null, action: string, cible = "", ip = "") {
  if (!dbConfigured()) return;
  try {
    await getDb().insert(t.auditLog).values({ adminId, action: action.slice(0, 80), cible: cible.slice(0, 200), ip: ip.slice(0, 64) });
  } catch (e) {
    console.error("[audit]", e instanceof Error ? e.message : e);
  }
  void purgeAudit();
}

/** 100 derniers événements, avec l'email du compte concerné. */
export async function listAudit(limit = 100) {
  await purgeAudit(true);
  const { desc, eq } = await import("drizzle-orm");
  return getDb()
    .select({ l: t.auditLog, email: t.admins.email })
    .from(t.auditLog)
    .leftJoin(t.admins, eq(t.admins.id, t.auditLog.adminId))
    .orderBy(desc(t.auditLog.createdAt))
    .limit(limit);
}

/** Journal paginé : une page d'événements + le nombre total. */
export async function listAuditPage(page: number, perPage: number) {
  await purgeAudit(true);
  const { desc, eq, sql } = await import("drizzle-orm");
  const db = getDb();
  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(t.auditLog);
  const total = Number(n);
  const pages = Math.max(1, Math.ceil(total / perPage));
  const p = Math.min(pages, Math.max(1, page || 1));
  const rows = await db
    .select({ l: t.auditLog, email: t.admins.email })
    .from(t.auditLog)
    .leftJoin(t.admins, eq(t.admins.id, t.auditLog.adminId))
    .orderBy(desc(t.auditLog.createdAt), desc(t.auditLog.id))
    .limit(perPage)
    .offset((p - 1) * perPage);
  return { rows, page: p, pages, total, from: total ? (p - 1) * perPage + 1 : 0, to: Math.min(p * perPage, total) };
}
