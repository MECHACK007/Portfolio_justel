import { NextResponse } from "next/server";
import { adminOrNull } from "@/server/auth/session";
import { verifySessionCsrf } from "@/server/security/csrf";
import { rateLimited } from "@/server/security/ratelimit";
import { ipFrom, sameOrigin } from "@/server/security/request";
import { addPhotos } from "@/server/services/gallery";
import { isGalleryCategory } from "@/shared/gallery";
import { databaseReady } from "@/server/services/system";
import { MAX_UPLOAD } from "@/server/storage/image";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Route fine : origine, session admin complète, CSRF, débit et taille ; le traitement des images est dans le service. */
export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return json({ ok: false, error: "Requête refusée." }, 403);
  if (!databaseReady()) return json({ ok: false, error: "Base de données non configurée." }, 503);
  const s = await adminOrNull();
  if (!s) return json({ ok: false, error: "Non autorisé." }, 401);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_UPLOAD * 5 + 1_000_000) return json({ ok: false, error: "Envoi trop volumineux." }, 413);

  const fd = await req.formData();
  if (!verifySessionCsrf(s.id, fd.get("csrf"))) return json({ ok: false, error: "Requête refusée." }, 403);
  if (await rateLimited("upload", String(s.admin.id), 60, 3600_000)) return json({ ok: false, error: "Trop d'envois. Réessayez plus tard." }, 429);

  const files = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 5);
  if (!files.length) return json({ ok: false, error: "Aucun fichier." }, 400);
  const legende = String(fd.get("legende") ?? "").trim().slice(0, 300);

  const cat = fd.get("categorie");
  const categorie = isGalleryCategory(cat) ? cat : null;

  const { added, errors } = await addPhotos(files, legende, categorie, s.admin.id, ipFrom(req.headers));
  return json({ ok: added > 0, added, errors }, added ? 200 : 422);
}
