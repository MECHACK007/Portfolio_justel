import { NextResponse } from "next/server";
import { cleanPath, cleanReferrer, isBot, recordPageView } from "@/server/services/analytics";
import { ipFrom, sameOrigin } from "@/server/security/request";
import { databaseReady } from "@/server/services/system";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const none = () => new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });

/** Route fine : filtre (origine, robots, taille), nettoie le chemin et la provenance, puis enregistre la visite. */
export async function POST(req: Request) {
  const sameSite = sameOrigin(req.headers) || req.headers.get("sec-fetch-site") === "same-origin";
  if (!sameSite || !databaseReady()) return none();
  const ua = (req.headers.get("user-agent") ?? "").slice(0, 400);
  if (isBot(ua)) return none();
  if (Number(req.headers.get("content-length") ?? 0) > 2_000) return none();

  let body: { path?: unknown; ref?: unknown };
  try {
    body = await req.json();
  } catch {
    return none();
  }
  const path = cleanPath(body.path);
  if (!path) return none();
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    await recordPageView({ path, referrer: cleanReferrer(body.ref, host), ip: ipFrom(req.headers), ua });
  } catch (e) {
    console.error("[track]", e instanceof Error ? e.message : e); // une mesure perdue ne doit jamais gêner le visiteur
  }
  return none();
}
