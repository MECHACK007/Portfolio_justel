import "server-only";
import { desc } from "drizzle-orm";
import { getDb, t } from "@/server/db";

export type ConferenceRow = typeof t.conferences.$inferSelect;
export const listConferences = () => getDb().select().from(t.conferences).orderBy(desc(t.conferences.date));
