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
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const origin = h.get("origin");
  // Cas normal : l'en-tête Origin est présent et correspond à l'hôte du site.
  if (origin && origin !== "null") {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  // Certains navigateurs ou réglages de confidentialité n'envoient pas Origin (ou envoient « null ») sur un formulaire du même site.
  // Sec-Fetch-Site est posé par le navigateur lui-même (une page tierce ne peut pas le falsifier) : « same-origin » prouve que la requête vient de notre site.
  const site = h.get("sec-fetch-site");
  if (site) return site === "same-origin";
  // Dernier recours (navigateur ancien) : l'adresse de la page d'origine (Referer) doit être celle de notre site.
  const referer = h.get("referer");
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }
  return false;
}
export async function assertSameOrigin() {
  if (!sameOrigin(await headers())) throw new Error("Origine refusée.");
}
