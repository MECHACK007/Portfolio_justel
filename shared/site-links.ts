/**
 * Un site externe est « disponible » seulement s'il a une vraie adresse https.
 * Une adresse vide ou un exemple (…example.com, ancien texte provisoire) affiche le message « Site non disponible ».
 * Pour mettre un site en ligne : renseigner sa vraie adresse (admin → Rubriques → Univers, champ « Site web »).
 */
export function siteAvailable(url?: string | null): boolean {
  if (!url) return false;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    return !/(^|\.)example\.(com|org|net)$/i.test(u.hostname);
  } catch {
    return false;
  }
}
