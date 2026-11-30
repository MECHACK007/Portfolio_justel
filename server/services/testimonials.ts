import "server-only";
import { desc } from "drizzle-orm";
import { getDb, t } from "@/server/db";

export type TestimonialRow = typeof t.testimonials.$inferSelect;
export const listTestimonials = () => getDb().select().from(t.testimonials).orderBy(desc(t.testimonials.createdAt));
