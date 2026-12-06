import "server-only";
import { getTestimonials } from "@/server/services/content";
import { sendReviewForModeration } from "@/server/mail/mailer";
import { databaseStore } from "./db-store";
import { dbConfigured, getDb, t } from "@/server/db";
import { refreshPublic } from "@/server/services/cache";
import { removeTestimonialPhoto, storeTestimonialPhoto } from "@/server/services/testimonial-photo";

/**
 * Couche de stockage des avis — indépendante du reste du site.
 * Pour brancher une base de données : implémenter `databaseStore` (db-store.ts)
 * et définir REVIEWS_DRIVER=database. Aucune autre modification nécessaire.
 */
export type NewReview = { name: string; role?: string; rating: number; message: string; /** Le visiteur a coché la case de consentement à la publication. */ consent?: boolean; /** Portrait facultatif (fichier brut, retraité à l'enregistrement). */ photo?: Buffer };
export type PublicReview = Omit<NewReview, "photo"> & { id: string; createdAt?: string; photo?: string };

export interface ReviewStore {
  /** Enregistre un avis (en attente de modération). */
  create(review: NewReview): Promise<void>;
  /** Avis approuvés, à afficher publiquement. */
  listApproved(): Promise<PublicReview[]>;
}

/** Pilote par défaut : l'avis est envoyé par email pour modération ; l'affichage vient de data/testimonials.json. */
export const emailStore: ReviewStore = {
  async create(review) {
    await sendReviewForModeration(review);
  },
  async listApproved() {
    const testimonials = await getTestimonials();
    return testimonials.items.map((t, i) => ({
      id: `static-${i}`,
      name: t.name,
      role: t.role,
      rating: "rating" in t ? Number((t as { rating?: number }).rating) || 5 : 5,
      message: t.quote,
      photo: "photo" in t ? ((t as { photo?: string | null }).photo ?? undefined) : undefined,
    }));
  },
};

/**
 * Pilote MySQL (par défaut dès que la base est configurée) : l'avis est enregistré « en attente » (masqué)
 * dans Témoignages de l'admin, où il se publie en un clic. Un e-mail de notification part en plus, sans bloquer.
 */
export const mysqlStore: ReviewStore = {
  async create(review) {
    const photo = review.photo ? await storeTestimonialPhoto(review.photo, true) : null;
    try {
      await getDb().insert(t.testimonials).values({
      nom: review.name.slice(0, 120),
      organisation: (review.role ?? "").slice(0, 150),
      texte: review.message.slice(0, 1500),
      rating: Math.min(5, Math.max(1, Math.round(review.rating))),
      publie: false,
      enAttente: true,
      photo,
      consentAt: review.consent ? new Date() : null,
    });
    } catch (e) {
      await removeTestimonialPhoto(photo);
      throw e;
    }
    refreshPublic();
    // Notification facultative : un e-mail non configuré ne doit pas faire échouer l'envoi de l'avis
    await sendReviewForModeration({ ...review, hasPhoto: !!photo }, true).catch((e) => console.warn("[reviews] notification e-mail non envoyée :", e instanceof Error ? e.message : e));
  },
  listApproved: emailStore.listApproved,
};

export function getReviewStore(): ReviewStore {
  if (process.env.REVIEWS_DRIVER !== "database" && dbConfigured()) return mysqlStore;
  return process.env.REVIEWS_DRIVER === "database" ? databaseStore : emailStore;
}
