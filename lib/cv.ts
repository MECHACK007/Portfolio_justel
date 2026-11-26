import fs from "node:fs";
import path from "node:path";

/**
 * Détecte le CV à télécharger (serveur, au build).
 * Déposez simplement /public/cv.pdf : le bouton « Télécharger mon CV » apparaît tout seul.
 */
export function findCv(): string | null {
  const file = path.join(process.cwd(), "public", "cv.pdf");
  return fs.existsSync(file) ? "/cv.pdf" : null;
}
