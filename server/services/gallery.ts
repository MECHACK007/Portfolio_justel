import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { getDb, t } from "@/server/db";
import { audit } from "@/server/services/audit";
import { refreshPublic } from "@/server/services/cache";
import { storage } from "@/server/storage";
import { processImage, UploadError } from "@/server/storage/image";

export type GalleryRow = typeof t.galleryItems.$inferSelect;

export const listGalleryItems = () => getDb().select().from(t.galleryItems).orderBy(asc(t.galleryItems.ordre));

async function nextOrder() {
  const [last] = await getDb().select({ o: t.galleryItems.ordre }).from(t.galleryItems).orderBy(desc(t.galleryItems.ordre)).limit(1);
  return (last?.o ?? 0) + 1;
}

/**
 * Enregistre UNE photo : retraitement obligatoire (sharp : rotation, EXIF/GPS supprimés, WebP, aperçu flou),
 * stockage, puis ligne en base. Utilisé par l'envoi depuis l'admin et par l'import du contenu du site.
 */
export async function storePhoto(input: Buffer, meta: { legende: string; categorie?: string | null; position?: string | null; cle?: string | null }) {
  const img = await processImage(input);
  await storage().put(img.name, img.data, "image/webp");
  try {
    await getDb()
      .insert(t.galleryItems)
      .values({
        type: "photo",
        url: img.name,
        legende: meta.legende.slice(0, 300),
        width: img.width,
        height: img.height,
        blur: img.blur,
        categorie: meta.categorie ?? null,
        position: meta.position ?? null,
        cle: meta.cle ?? null,
        ordre: await nextOrder(),
      });
  } catch (e) {
    await storage().remove(img.name).catch(() => {}); // pas de fichier orphelin si l'insertion échoue
    throw e;
  }
  return img.name;
}

/** Envoi depuis l'admin : plusieurs photos, mêmes légende et catégorie. */
export async function addPhotos(files: File[], legende: string, categorie: string | null, adminId: number, ip: string) {
  let added = 0;
  const errors: string[] = [];
  for (const f of files) {
    try {
      await storePhoto(Buffer.from(await f.arrayBuffer()), { legende, categorie });
      added++;
    } catch (e) {
      if (e instanceof UploadError) errors.push(e.message);
      else {
        console.error("[upload]", e instanceof Error ? e.message : e);
        errors.push("Échec de l'enregistrement.");
      }
    }
  }
  if (added) {
    await audit(adminId, "galerie_ajout_photos", `${added} photo(s)`, ip);
    refreshPublic();
  }
  return { added, errors };
}

/** Cet élément importé existe-t-il déjà ? */
export async function galleryKeyExists(cle: string) {
  const [r] = await getDb().select({ id: t.galleryItems.id }).from(t.galleryItems).where(eq(t.galleryItems.cle, cle)).limit(1);
  return Boolean(r);
}
