import "server-only";
import { dbConfigured } from "@/server/db";

/** La base de données est-elle configurée ? (le site public fonctionne sans, l'admin non) */
export const databaseReady = dbConfigured;
