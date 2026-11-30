import gallery from "@/data/gallery.json";

/** Catégories de la galerie (partagées admin / site). */
export const GALLERY_CATEGORIES: { id: string; label: string }[] = gallery.categories;
export const isGalleryCategory = (v: unknown): v is string => typeof v === "string" && GALLERY_CATEGORIES.some((c) => c.id === v);
