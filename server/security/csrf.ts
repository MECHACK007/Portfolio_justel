import "server-only";
import { hmac, safeEqual } from "./crypto";

/** CSRF (2/2) : jeton dans les formulaires admin. Lié à la session (ou horodaté pour les formulaires sans session). */
export const csrfForSession = (sessionId: string) => hmac(`csrf:${sessionId}`);
export const verifySessionCsrf = (sessionId: string, token: unknown) =>
  typeof token === "string" && safeEqual(token, csrfForSession(sessionId));

const TTL = 2 * 60 * 60 * 1000;
export function csrfAnonymous(scope: string): string {
  const ts = Date.now().toString(36);
  return `${ts}.${hmac(`csrf:${scope}:${ts}`)}`;
}
export function verifyAnonymousCsrf(scope: string, token: unknown): boolean {
  if (typeof token !== "string") return false;
  const [ts, sig] = token.split(".");
  if (!ts || !sig) return false;
  const age = Date.now() - parseInt(ts, 36);
  return age >= 0 && age < TTL && safeEqual(sig, hmac(`csrf:${scope}:${ts}`));
}
