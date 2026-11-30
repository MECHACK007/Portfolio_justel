import "server-only";
import fs from "node:fs";
import path from "node:path";

/** Le PDF vit dans /private (hors du dossier public) : il n'est jamais servi directement. */
export const CV_FILE = path.join(process.cwd(), "private", "cv.pdf");
export const CV_PAGE = "/demande-cv";

/** Lien vers la page de demande si un CV est déposé dans /private/cv.pdf. */
export function findCv(): string | null {
  return fs.existsSync(CV_FILE) ? CV_PAGE : null;
}

/** Lit le PDF privé ; null s'il n'est pas déposé. */
export async function readCvPdf(): Promise<Buffer | null> {
  try {
    return await (await import("node:fs/promises")).readFile(CV_FILE);
  } catch {
    return null;
  }
}
