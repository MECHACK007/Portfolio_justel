import "server-only";
import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(8, "8 caractères minimum.")
  .max(200)
  .refine((p) => /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p), "Mélangez minuscules, majuscules et chiffres.");

export const emailSchema = z.string().trim().toLowerCase().email().max(255);

export const resetSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((d) => d.password === d.confirm, { message: "Les deux mots de passe diffèrent.", path: ["confirm"] });

export const changeSchema = z
  .object({ current: z.string().max(200), password: passwordSchema, confirm: z.string() })
  .refine((d) => d.password === d.confirm, { message: "Les deux mots de passe diffèrent.", path: ["confirm"] });
