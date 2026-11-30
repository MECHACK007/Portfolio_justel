import { NextResponse } from "next/server";
import { readCvPdf } from "@/server/services/cv";
import { consumeCvToken } from "@/server/services/cv-requests";
import { databaseReady } from "@/server/services/system";
import { rateLimited } from "@/server/security/ratelimit";
import { ipFrom, sameOrigin } from "@/server/security/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const text = (msg: string, status: number) =>
  new NextResponse(msg, { status, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" } });

/** Téléchargement : POST uniquement (jamais un GET qui consomme le jeton), jeton à usage unique. */
export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return text("Requête refusée.", 403);
  if (!databaseReady()) return text("Service indisponible.", 503);
  if (await rateLimited("cvdl", ipFrom(req.headers), 20, 3600_000)) return text("Trop de tentatives.", 429);
  const token = String((await req.formData()).get("token") ?? "");
  const file = await readCvPdf();
  if (!file) return text("CV indisponible.", 404);
  // Le jeton n'est consommé qu'une fois le fichier lu avec succès
  if (!(await consumeCvToken(token))) return text("Lien invalide, expiré ou déjà utilisé.", 410);
  return new NextResponse(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="CV-Do-Justel-PIANDA.pdf"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
