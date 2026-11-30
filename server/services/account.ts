import "server-only";
import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb, t } from "@/server/db";
import { newSecret, qrFor, sealSecret } from "@/server/auth/totp";
import { decrypt, sha256 } from "@/server/security/crypto";

/** Le lien de réinitialisation du mot de passe est-il encore valable ? */
export async function isResetTokenValid(token: string) {
  if (token.length > 100) return false;
  const [row] = await getDb()
    .select({ id: t.passwordResets.id })
    .from(t.passwordResets)
    .where(and(eq(t.passwordResets.tokenHash, sha256(token)), isNull(t.passwordResets.utiliseLe), gt(t.passwordResets.expireLe, new Date())))
    .limit(1);
  return Boolean(row);
}

/** Données d'activation 2FA : le secret est créé (chiffré) au premier affichage puis réutilisé jusqu'à validation. */
export async function prepareTotpSetup(admin: { id: number; email: string; totpSecret: string | null }) {
  let sealed = admin.totpSecret;
  if (!sealed) {
    sealed = sealSecret(newSecret());
    await getDb().update(t.admins).set({ totpSecret: sealed }).where(and(eq(t.admins.id, admin.id), eq(t.admins.totpEnabled, false)));
  }
  const secret = decrypt(sealed);
  return { secret, qr: await qrFor(secret, admin.email) };
}

/** Codes de secours encore utilisables. */
export async function countBackupCodesLeft(adminId: number) {
  const { sql } = await import("drizzle-orm");
  const [r] = await getDb()
    .select({ n: sql<number>`count(*)` })
    .from(t.adminBackupCodes)
    .where(and(eq(t.adminBackupCodes.adminId, adminId), isNull(t.adminBackupCodes.usedAt)));
  return Number(r?.n ?? 0);
}

/** Appareils connectés (sessions complètes et non expirées), la plus récente d'abord. */
export async function listActiveSessions(adminId: number) {
  const { desc } = await import("drizzle-orm");
  return getDb()
    .select({ id: t.sessions.id, ip: t.sessions.ip, userAgent: t.sessions.userAgent, createdAt: t.sessions.createdAt, lastSeenAt: t.sessions.lastSeenAt })
    .from(t.sessions)
    .where(and(eq(t.sessions.adminId, adminId), eq(t.sessions.twofaDone, true), gt(t.sessions.expireLe, new Date())))
    .orderBy(desc(t.sessions.lastSeenAt));
}

/** Description lisible d'un navigateur à partir de son User-Agent (« Chrome · Windows »). */
export function describeDevice(ua: string | null) {
  const u = ua ?? "";
  const browser = /Edg\//.test(u) ? "Edge" : /OPR\//.test(u) ? "Opera" : /Firefox\//.test(u) ? "Firefox" : /Chrome\//.test(u) ? "Chrome" : /Safari\//.test(u) ? "Safari" : "Navigateur";
  const os = /Android/.test(u) ? "Android" : /iPhone|iPad/.test(u) ? "iPhone / iPad" : /Windows/.test(u) ? "Windows" : /Mac OS X/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "Système inconnu";
  return { label: `${browser} · ${os}`, mobile: /Android|iPhone|iPad|Mobile/.test(u) };
}
