import "server-only";
import { processImage, UploadError } from "@/server/storage/image";
import { storage } from "@/server/storage";

/** Poids maximal d'une photo envoyée par un visiteur (l'admin peut aller jusqu'à MAX_UPLOAD). */
export const MAX_PUBLIC_PHOTO = 5 * 1024 * 1024;

/**
 * Enregistre le portrait d'un avis : retraitement obligatoire (rotation, EXIF/GPS supprimés, WebP léger, nom aléatoire).
 * Renvoie le chemin servi par /media. `fromVisitor` : refuse les SVG et limite le poids.
 */
export async function storeTestimonialPhoto(input: Buffer, fromVisitor = false): Promise<string> {
  if (fromVisitor) {
    if (input.length > MAX_PUBLIC_PHOTO) throw new UploadError("Photo trop lourde (5 Mo maximum).");
    if (/<svg[\s>]/i.test(input.subarray(0, 2048).toString("utf8"))) throw new UploadError("Format non accepté : envoyez une photo (JPEG, PNG, WebP, HEIC…).");
  }
  const img = await processImage(input, "avatar");
  await storage().put(img.name, img.data, "image/webp");
  return `/media/${img.name}`;
}

/** Supprime le fichier d'une photo d'avis (sans erreur si elle n'existe plus ou n'est pas gérée ici). */
export async function removeTestimonialPhoto(path: string | null | undefined) {
  const name = path?.startsWith("/media/") ? path.slice("/media/".length) : "";
  if (name) await storage().remove(name).catch(() => {});
}
