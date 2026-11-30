import { z } from "zod";

/** Schéma partagé client/serveur (aucune dépendance serveur : importable côté navigateur). */
export const cvRequestSchema = z.object({
  nom: z.string().trim().min(2, "Merci d'indiquer votre nom.").max(120),
  email: z.string().trim().toLowerCase().email("Adresse email invalide.").max(255),
  organisation: z.string().trim().max(150).optional().default(""),
  motif: z.string().trim().min(10, "Précisez brièvement le motif (10 caractères minimum).").max(1000),
  website: z.string().max(0).optional().or(z.literal("")),
});
export type CvRequestInput = z.infer<typeof cvRequestSchema>;
