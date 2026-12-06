"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { asc, desc, eq, gt, lt } from "drizzle-orm";
import { conferenceSchema, idSchema, legendeSchema, testimonialSchema } from "@/server/validators/content";
import { getDb, t } from "@/server/db";
import { audit } from "@/server/services/audit";
import { storage } from "@/server/storage";
import { removeTestimonialPhoto, storeTestimonialPhoto } from "@/server/services/testimonial-photo";
import { UploadError } from "@/server/storage/image";
import { parseVideoUrl } from "@/shared/video";
import { isGalleryCategory } from "@/shared/gallery";
import { authorizeCvRequest, setCvStatus } from "@/server/services/cv-requests";
import { guard, refreshPublic, run, type State } from "./guard";

const bool = (v: FormDataEntryValue | null) => v === "on" || v === "1" || v === "true";

/* ---------- Galerie ---------- */

export async function addVideo(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const v = parseVideoUrl(String(fd.get("url") ?? ""));
    if (!v) return { error: "Lien refusé : seuls les liens https YouTube, Vimeo et Facebook sont acceptés." };
    const legende = legendeSchema.parse(String(fd.get("legende") ?? ""));
    const db = getDb();
    const [last] = await db.select({ o: t.galleryItems.ordre }).from(t.galleryItems).orderBy(desc(t.galleryItems.ordre)).limit(1);
    await db.insert(t.galleryItems).values({ type: "video", url: v.url, legende, ordre: (last?.o ?? 0) + 1 });
    await audit(s.admin.id, "galerie_ajout_video", v.url, ip);
    refreshPublic();
    return { ok: "Vidéo ajoutée." };
  });
}

export async function updateGalleryItem(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const n = idSchema.parse(fd.get("id"));
    const legende = legendeSchema.parse(String(fd.get("legende") ?? ""));
    const cat = fd.get("categorie");
    const categorie = isGalleryCategory(cat) ? cat : null;
    await getDb().update(t.galleryItems).set({ legende, categorie, publie: bool(fd.get("publie")) }).where(eq(t.galleryItems.id, n));
    await audit(s.admin.id, "galerie_modification", String(n), ip);
    refreshPublic();
    return { ok: "Enregistré." };
  });
}

/** Masquer / afficher un élément de la galerie en un clic. */
export async function setGalleryVisibility(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const n = idSchema.parse(fd.get("id"));
    const publie = fd.get("publie") === "1";
    await getDb().update(t.galleryItems).set({ publie }).where(eq(t.galleryItems.id, n));
    await audit(s.admin.id, "galerie_modification", String(n), ip);
    refreshPublic();
    return {};
  });
}

export async function deleteGalleryItem(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const n = idSchema.parse(fd.get("id"));
    const db = getDb();
    const [item] = await db.select().from(t.galleryItems).where(eq(t.galleryItems.id, n)).limit(1);
    if (!item) return { error: "Élément introuvable." };
    await db.delete(t.galleryItems).where(eq(t.galleryItems.id, n));
    if (item.type === "photo") await storage().remove(item.url).catch((e) => console.error("[storage]", e instanceof Error ? e.message : e));
    await audit(s.admin.id, "galerie_suppression", `${item.type}:${item.url}`, ip);
    refreshPublic();
    return { ok: "Supprimé." };
  });
}

/** Réordonnancement : échange la position avec le voisin (haut / bas). */
export async function moveGalleryItem(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const n = idSchema.parse(fd.get("id"));
    const up = fd.get("dir") === "up";
    const db = getDb();
    const [cur] = await db.select().from(t.galleryItems).where(eq(t.galleryItems.id, n)).limit(1);
    if (!cur) return { error: "Élément introuvable." };
    const [nb] = await db
      .select()
      .from(t.galleryItems)
      .where(up ? lt(t.galleryItems.ordre, cur.ordre) : gt(t.galleryItems.ordre, cur.ordre))
      .orderBy(up ? desc(t.galleryItems.ordre) : asc(t.galleryItems.ordre))
      .limit(1);
    if (!nb) return {};
    await db.update(t.galleryItems).set({ ordre: nb.ordre }).where(eq(t.galleryItems.id, cur.id));
    await db.update(t.galleryItems).set({ ordre: cur.ordre }).where(eq(t.galleryItems.id, nb.id));
    await audit(s.admin.id, "galerie_ordre", String(n), ip);
    refreshPublic();
    return {};
  });
}

/* ---------- Conférences ---------- */

export async function saveConference(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const parsed = conferenceSchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) return { error: "Vérifiez les champs (date, événement, ville et pays obligatoires)." };
    const db = getDb();
    const rawId = String(fd.get("id") ?? "");
    if (rawId) {
      const n = idSchema.parse(rawId);
      await db.update(t.conferences).set(parsed.data).where(eq(t.conferences.id, n));
      await audit(s.admin.id, "conference_modification", String(n), ip);
    } else {
      await db.insert(t.conferences).values(parsed.data);
      await audit(s.admin.id, "conference_ajout", parsed.data.evenement, ip);
    }
    refreshPublic();
    return { ok: "Enregistré." };
  });
}

export async function deleteConference(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const n = idSchema.parse(fd.get("id"));
    await getDb().delete(t.conferences).where(eq(t.conferences.id, n));
    await audit(s.admin.id, "conference_suppression", String(n), ip);
    refreshPublic();
    return { ok: "Supprimé." };
  });
}

/* ---------- Témoignages ---------- */

export async function saveTestimonial(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const parsed = testimonialSchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) return { error: "Vérifiez les champs (nom et texte de 10 caractères minimum)." };
    const db = getDb();
    const rawId = String(fd.get("id") ?? "");
    const n = rawId ? idSchema.parse(rawId) : null;
    const [existing] = n ? await db.select({ photo: t.testimonials.photo }).from(t.testimonials).where(eq(t.testimonials.id, n)).limit(1) : [];

    // Photo facultative : nouvelle photo, conservation de l'actuelle, ou retrait
    let photo = existing?.photo ?? null;
    const file = fd.get("photo__file");
    let added: string | null = null;
    if (file instanceof File && file.size > 0) {
      try {
        added = await storeTestimonialPhoto(Buffer.from(await file.arrayBuffer()));
      } catch (e) {
        if (e instanceof UploadError) return { error: e.message };
        throw e;
      }
      photo = added;
    } else if (fd.get("photo__remove") === "on") {
      photo = null;
    }

    const values = { ...parsed.data, photo, publie: bool(fd.get("publie")), enAttente: false };
    try {
      if (n) {
        await db.update(t.testimonials).set(values).where(eq(t.testimonials.id, n));
        await audit(s.admin.id, "temoignage_modification", String(n), ip);
      } else {
        await db.insert(t.testimonials).values(values);
        await audit(s.admin.id, "temoignage_ajout", values.nom, ip);
      }
    } catch (e) {
      await removeTestimonialPhoto(added); // pas de fichier orphelin si l'enregistrement échoue
      throw e;
    }
    if (existing?.photo && existing.photo !== photo) await removeTestimonialPhoto(existing.photo);
    refreshPublic();
    return { ok: "Enregistré." };
  });
}

/** Retire un témoignage du site (ou le republie) sans le supprimer. */
export async function setTestimonialVisibility(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const n = idSchema.parse(fd.get("id"));
    const publie = fd.get("publie") === "1";
    await getDb().update(t.testimonials).set({ publie, enAttente: false }).where(eq(t.testimonials.id, n));
    await audit(s.admin.id, publie ? "temoignage_republie" : "temoignage_retire", String(n), ip);
    refreshPublic();
    return { ok: publie ? "Témoignage republié." : "Témoignage retiré du site." };
  });
}

export async function deleteTestimonial(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const n = idSchema.parse(fd.get("id"));
    const [row] = await getDb().select({ photo: t.testimonials.photo }).from(t.testimonials).where(eq(t.testimonials.id, n)).limit(1);
    await getDb().delete(t.testimonials).where(eq(t.testimonials.id, n));
    await removeTestimonialPhoto(row?.photo);
    await audit(s.admin.id, "temoignage_suppression", String(n), ip);
    refreshPublic();
    return { ok: "Supprimé." };
  });
}

/* ---------- Demandes de CV (POST uniquement, depuis la page de confirmation) ---------- */

export async function decideCv(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const n = idSchema.parse(fd.get("id"));
    const action = String(fd.get("action"));
    if (action === "autoriser") {
      const sent = await authorizeCvRequest(n);
      if (!sent) return { error: "Cette demande ne peut pas être autorisée." };
      await audit(s.admin.id, "cv_autorise", String(n), ip);
      revalidatePath("/admin", "layout");
      return { ok: `Demande acceptée : le lien de téléchargement a été envoyé à ${sent.email}.` };
    } else if (action === "refuser" || action === "revoquer") {
      await setCvStatus(n, action === "refuser" ? "refusee" : "revoquee");
      await audit(s.admin.id, action === "refuser" ? "cv_refuse" : "cv_revoque", String(n), ip);
    } else {
      return { error: GENERIC_ACTION };
    }
    revalidatePath("/admin", "layout"); // statuts, pastille du menu et tableau de bord à jour
    return { ok: "Décision enregistrée." };
  });
}
const GENERIC_ACTION = "Action inconnue.";

