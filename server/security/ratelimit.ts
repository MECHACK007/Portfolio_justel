import "server-only";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { dbConfigured, getDb, t } from "@/server/db";

/**
 * Limitation de débit stockée en base (partagée entre instances, résiste aux redémarrages).
 * Renvoie true si la limite est dépassée. Sans base configurée, repli en mémoire (développement).
 */
const mem = new Map<string, number[]>();

export async function rateLimited(bucket: string, key: string, max: number, windowMs: number): Promise<boolean> {
  const since = new Date(Date.now() - windowMs);
  if (!dbConfigured()) {
    const k = `${bucket}:${key}`;
    const recent = (mem.get(k) ?? []).filter((x) => x > since.getTime());
    if (recent.length >= max) return true;
    recent.push(Date.now());
    mem.set(k, recent);
    return false;
  }
  const db = getDb();
  const [row] = await db
    .select({ n: sql<number>`count(*)` })
    .from(t.rateLimits)
    .where(and(eq(t.rateLimits.bucket, bucket), eq(t.rateLimits.key, key.slice(0, 255)), gt(t.rateLimits.createdAt, since)));
  if (Number(row?.n ?? 0) >= max) return true;
  await db.insert(t.rateLimits).values({ bucket, key: key.slice(0, 255) });
  if (Math.random() < 0.02) await db.delete(t.rateLimits).where(lt(t.rateLimits.createdAt, new Date(Date.now() - 24 * 3600_000)));
  return false;
}
