import "server-only";
import { rateLimited } from "@/server/security/ratelimit";

/** Contact / avis : 5 envois par IP et par 10 minutes (stocké en base). */
export const isRateLimited = (key: string) => rateLimited("contact", key, 5, 10 * 60 * 1000);
