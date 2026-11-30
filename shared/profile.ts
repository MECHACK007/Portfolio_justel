import profileData from "@/data/profile.json";
import linksData from "@/data/links.json";

/** Contenu du site, éditable dans /data/*.json (aucun code à toucher). */
export const profile = profileData;
export const links = linksData;

/** URL publique du site (SEO, sitemap, Open Graph). À définir via NEXT_PUBLIC_SITE_URL. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.dojustel-pianda.com").replace(/\/$/, "");

/** Motifs du formulaire de contact (partagés client + serveur). */
export const CONTACT_REASONS = [
  "Invitation conférence",
  "Formation",
  "Collaboration / Communication",
  "Partenariat association",
  "Autre",
] as const;
