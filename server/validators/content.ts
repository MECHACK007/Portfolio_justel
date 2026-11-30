import "server-only";
import { z } from "zod";

export const idSchema = z.coerce.number().int().positive();
export const legendeSchema = z.string().trim().max(300);

export const conferenceSchema = z.object({
  date: z.coerce.date(),
  evenement: z.string().trim().min(2).max(200),
  ville: z.string().trim().min(1).max(100),
  pays: z.string().trim().min(1).max(100),
  theme: z.string().trim().max(300).default(""),
  role: z.string().trim().max(150).default(""),
});

export const testimonialSchema = z.object({
  nom: z.string().trim().min(2).max(120),
  organisation: z.string().trim().max(150).default(""),
  texte: z.string().trim().min(10).max(1500),
  rating: z.coerce.number().int().min(1).max(5).default(5),
});
