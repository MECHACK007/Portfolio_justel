import { z } from "zod";
import { CONTACT_REASONS } from "@/shared/profile";

/** Schéma partagé : validation côté client (UX) ET côté serveur (sécurité). */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Merci d'indiquer votre nom.").max(100),
  email: z.string().trim().email("Adresse email invalide.").max(200),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+\d\s().-]*$/, "Numéro de téléphone invalide.")
    .optional()
    .or(z.literal("")),
  reason: z.enum(CONTACT_REASONS, { message: "Choisissez un motif." }),
  message: z.string().trim().min(10, "Votre message est un peu court (10 caractères minimum).").max(4000),
  /** Honeypot : doit rester vide (les robots le remplissent). */
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ContactInput = z.infer<typeof contactSchema>;
