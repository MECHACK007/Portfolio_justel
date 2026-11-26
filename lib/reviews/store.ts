import testimonials from "@/data/testimonials.json";
import { sendReviewForModeration } from "@/lib/mailer";
import { databaseStore } from "./db-store";

/**
 * Couche de stockage des avis — indépendante du reste du site.
 * Pour brancher une base de données : implémenter `databaseStore` (db-store.ts)
 * et définir REVIEWS_DRIVER=database. Aucune autre modification nécessaire.
 */
export type NewReview = { name: string; role?: string; rating: number; message: string };
export type PublicReview = NewReview & { id: string; createdAt?: string };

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
    return testimonials.items.map((t, i) => ({
      id: `static-${i}`,
      name: t.name,
      role: t.role,
      rating: "rating" in t ? Number((t as { rating?: number }).rating) || 5 : 5,
      message: t.quote,
    }));
  },
};

export function getReviewStore(): ReviewStore {
  return process.env.REVIEWS_DRIVER === "database" ? databaseStore : emailStore;
}
