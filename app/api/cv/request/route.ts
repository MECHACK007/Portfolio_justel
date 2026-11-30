import { NextResponse } from "next/server";
import { cvRequestSchema } from "@/shared/schemas/cv";
import { createCvRequest } from "@/server/services/cv-requests";
import { databaseReady } from "@/server/services/system";
import { rateLimited } from "@/server/security/ratelimit";
import { ipFrom, sameOrigin } from "@/server/security/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return fail("Requête refusée.", 403);
  if (!databaseReady()) return fail("Service momentanément indisponible.", 503);
  if (Number(req.headers.get("content-length") ?? 0) > 20_000) return fail("Requête trop volumineuse.", 413);
  // 3 demandes par heure et par IP
  if (await rateLimited("cv", ipFrom(req.headers), 3, 3600_000)) return fail("Trop de demandes. Réessayez plus tard.", 429);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Requête invalide.", 400);
  }
  if (typeof body === "object" && body && "website" in body && (body as { website?: string }).website) return NextResponse.json({ ok: true });

  const parsed = cvRequestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Certains champs sont invalides.", fields: parsed.error.flatten().fieldErrors }, { status: 422 });

  try {
    await createCvRequest(parsed.data);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[cv/request]", e instanceof Error ? e.message : e);
    return fail("L'envoi a échoué.", 500);
  }
}
