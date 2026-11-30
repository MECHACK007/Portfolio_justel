import { z } from "zod";

/** Schéma partagé (client + serveur) d'un avis laissé par un visiteur. */
export const reviewSchema = z.object({
  name: z.string().trim().min(2, "Merci d'indiquer votre nom.").max(80),
  role: z.string().trim().max(100).optional().or(z.literal("")),
  rating: z.coerce.number().int("Choisissez une note.").min(1, "Choisissez une note de 1 à 5.").max(5),
  message: z.string().trim().min(10, "Votre avis est un peu court (10 caractères minimum).").max(1000, "1000 caractères maximum."),
  consent: z.literal(true, { message: "Votre accord est nécessaire pour publier l'avis." }),
  /** Honeypot : doit rester vide (les robots le remplissent). */
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
