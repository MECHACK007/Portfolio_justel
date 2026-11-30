import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * Détection du logo (serveur uniquement, au build).
 * Déposez simplement /public/logo.svg (ou logo.png) — et éventuellement
 * /public/logo-light.svg|png pour les fonds foncés. Aucun code à modifier.
 */
export type LogoFile = { publicPath: string; absPath: string; ext: "svg" | "png" };

function find(base: string): LogoFile | null {
  for (const ext of ["svg", "png"] as const) {
    const absPath = path.join(process.cwd(), "public", `${base}.${ext}`);
    if (fs.existsSync(absPath)) return { publicPath: `/${base}.${ext}`, absPath, ext };
  }
  return null;
}

export const findLogo = () => find("logo");
export const findLogoLight = () => find("logo-light");
/** Symbole seul (sans le nom), pour les petites tailles : /public/logo-mark.png */
export const findLogoMark = () => find("logo-mark");

/** Logo encodé en data URL (pour favicon et image Open Graph). */
export function logoDataUrl(file: LogoFile): string {
  const mime = file.ext === "svg" ? "image/svg+xml" : "image/png";
  return `data:${mime};base64,${fs.readFileSync(file.absPath).toString("base64")}`;
}

/** Logo du créateur du site (footer). Déposez /public/mb-rosca.svg (ou .png) : il apparaît tout seul. */
export const findCreditLogo = () => find("mb-rosca");
