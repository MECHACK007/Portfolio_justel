import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import gallery from "@/data/gallery.json";
import testimonials from "@/data/testimonials.json";
import conferences from "@/data/conferences.json";
import type { Photo, Video } from "@/components/MediaGallery";
import { dbConfigured, getDb, t } from "@/server/db";
import { parseVideoUrl, youtubeThumb } from "@/shared/video";

/**
 * Contenus publics. La base MySQL est la SOURCE UNIQUE (tout le contenu y a été importé : `npm run import-content`).
 * Les fichiers data/*.json ne servent plus que de secours si la base est absente ou injoignable.
 * Les pages sont générées statiquement et régénérées par revalidatePath à chaque modification depuis l'admin.
 */
async function fromDb<T>(fn: () => Promise<T[]>): Promise<T[] | null> {
  if (!dbConfigured()) return null;
  try {
    return await fn();
  } catch (e) {
    console.error("[content] base injoignable, repli sur les fichiers du site :", e instanceof Error ? e.message : e);
    return null;
  }
}

export async function getGallery() {
  const rows = await fromDb(() => getDb().select().from(t.galleryItems).where(eq(t.galleryItems.publie, true)).orderBy(asc(t.galleryItems.ordre)));
  if (!rows) return gallery;
  const photos: Photo[] = rows
    .filter((r) => r.type === "photo")
    .map((r) => ({
      src: `/media/${r.url}`,
      alt: r.legende || "Photo de la galerie",
      w: r.width ?? 1600,
      h: r.height ?? 1067,
      span: "",
      blur: r.blur ?? undefined,
      pos: r.position ?? undefined,
      cat: r.categorie ?? undefined,
    }));
  const videos: Video[] = rows
    .filter((r) => r.type === "video")
    .map((r) => {
      const v = parseVideoUrl(r.url);
      return { title: r.legende || "Vidéo", poster: v?.youtubeId ? youtubeThumb(v.youtubeId) : "/images/gallery/video-1.svg", youtubeId: v?.youtubeId ?? "", src: "", href: v && !v.youtubeId ? v.url : undefined };
    });
  return { ...gallery, photos, videos };
}

export async function getTestimonials() {
  const rows = await fromDb(() => getDb().select().from(t.testimonials).where(eq(t.testimonials.publie, true)).orderBy(desc(t.testimonials.createdAt)));
  if (!rows) return testimonials;
  return { ...testimonials, items: rows.map((r) => ({ quote: r.texte, name: r.nom, role: r.organisation, rating: r.rating, photo: r.photo ?? undefined })) };
}

export async function getConferenceEvents() {
  type Evt = { year: string; name: string; city: string; country: string; role: string; attendees: string; theme: string; summary: string };
  const rows = await fromDb(() => getDb().select().from(t.conferences).orderBy(desc(t.conferences.date)));
  if (!rows) return conferences.events as unknown as Evt[];
  return rows.map((r) => ({ year: String(r.date.getUTCFullYear()), name: r.evenement, city: r.ville, country: r.pays, role: r.role, attendees: "", theme: r.theme, summary: r.theme }));
}
