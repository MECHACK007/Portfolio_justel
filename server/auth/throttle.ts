import "server-only";
import { and, eq, gt, sql } from "drizzle-orm";
import { getDb, t } from "@/server/db";

/** Anti force brute : 5 échecs en 15 min, par IP et par email, comptés en base. */
const WINDOW = 15 * 60_000;
const MAX = 5;

export async function isBlocked(ip: string, email: string): Promise<boolean> {
  const db = getDb();
  const since = new Date(Date.now() - WINDOW);
  const count = async (col: typeof t.loginAttempts.ip | typeof t.loginAttempts.email, v: string) => {
    const [r] = await db
      .select({ n: sql<number>`count(*)` })
      .from(t.loginAttempts)
      .where(and(eq(col, v), eq(t.loginAttempts.success, false), gt(t.loginAttempts.createdAt, since)));
    return Number(r?.n ?? 0);
  };
  return (await count(t.loginAttempts.ip, ip)) >= MAX || (await count(t.loginAttempts.email, email)) >= MAX;
}
export async function recordAttempt(ip: string, email: string, success: boolean) {
  await getDb().insert(t.loginAttempts).values({ ip, email: email.slice(0, 255), success });
}
/** Temps de réponse constant : on attend d'avoir atteint la durée minimale. */
export async function constantTime<T>(minMs: number, fn: () => Promise<T>): Promise<T> {
  const start = Date.now();
  const out = await fn();
  const rest = minMs - (Date.now() - start);
  if (rest > 0) await new Promise((r) => setTimeout(r, rest));
  return out;
}
