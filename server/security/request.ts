import "server-only";
import { headers } from "next/headers";

/** IP du client. Derrière le proxy de l'hébergeur, x-forwarded-for est renseigné par celui-ci. */
export function ipFrom(h: Headers): string {
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim().slice(0, 64);
}
export async function currentIp() {
  return ipFrom(await headers());
}
export async function currentUa() {
  return ((await headers()).get("user-agent") ?? "").slice(0, 255);
}

/** CSRF (1/2) : sur toute requête d'écriture, l'en-tête Origin doit correspondre à l'hôte du site. */
export function sameOrigin(h: Headers): boolean {
  const origin = h.get("origin");
  if (!origin) return false;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
export async function assertSameOrigin() {
  if (!sameOrigin(await headers())) throw new Error("Origine refusée.");
}
