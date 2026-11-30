import "server-only";
import type { ReviewStore } from "./store";

/**
 * PILOTE BASE DE DONNÉES — à implémenter quand la cliente aura choisi son fournisseur
 * (Supabase, Neon/Postgres, Firebase, PlanetScale…). Voir docs/avis-base-de-donnees.md
 * pour le schéma de table et les étapes.
 *
 * Contrat à respecter :
 *  - create()       : insérer l'avis avec status = "pending" (jamais publié directement)
 *  - listApproved() : renvoyer uniquement status = "approved", du plus récent au plus ancien
 *
 * Exemple (Supabase, via fetch, sans dépendance) — à adapter :
 *   const url = process.env.DATABASE_URL, key = process.env.DATABASE_KEY;
 *   await fetch(`${url}/rest/v1/reviews`, { method: "POST", headers: { apikey: key!, Authorization: `Bearer ${key}`,
 *     "Content-Type": "application/json" }, body: JSON.stringify({ ...review, status: "pending" }) });
 */
const NOT_READY = "REVIEWS_DRIVER=database : le pilote n'est pas encore implémenté (lib/reviews/db-store.ts).";

export const databaseStore: ReviewStore = {
  async create() {
    throw new Error(NOT_READY);
  },
  async listApproved() {
    throw new Error(NOT_READY);
  },
};
