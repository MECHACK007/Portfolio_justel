import "server-only";
import type { State } from "@/shared/types";
import { refreshPublic } from "@/server/services/cache";
import { requireAdmin } from "@/server/auth/session";
import { verifySessionCsrf } from "@/server/security/csrf";
import { assertSameOrigin, currentIp } from "@/server/security/request";

export type { State };
export const GENERIC = "Une erreur est survenue. Réessayez.";

/** Garde commune des actions du panneau : origine, session complète (revérifiée), jeton CSRF. */
export async function guard(fd: FormData) {
  await assertSameOrigin();
  const s = await requireAdmin();
  if (!verifySessionCsrf(s.id, fd.get("csrf"))) throw new Error("CSRF invalide");
  return { s, ip: await currentIp() };
}

/** Exécute une action en renvoyant un message générique en cas d'erreur (détails dans les logs uniquement). */
export async function run(fn: () => Promise<State>): Promise<State> {
  try {
    return await fn();
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_")) throw e;
    const detail = e instanceof Error ? e.message : String(e);
    console.error("[admin]", e instanceof Error ? (e.stack ?? detail) : e);
    // En développement, la cause réelle est affichée pour faciliter le diagnostic ; jamais en production.
    return { error: process.env.NODE_ENV === "production" ? GENERIC : `${GENERIC} (détail : ${detail})` };
  }
}

export { refreshPublic };
