import { NextResponse } from "next/server";
import { isRateLimited } from "@/server/services/rate-limit";
import { ipFrom, sameOrigin } from "@/server/security/request";
import { MailConfigError } from "@/server/mail/mailer";
import { reviewSchema } from "@/shared/schemas/review";
import { getReviewStore } from "@/server/services/reviews/store";
import { MAX_PUBLIC_PHOTO } from "@/server/services/testimonial-photo";
import { UploadError } from "@/server/storage/image";

// Runtime Node.js ; route dynamique (comme /api/contact).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return NextResponse.json({ ok: false, error: "Requête refusée." }, { status: 403 });
  const ip = ipFrom(req.headers);
  if (await isRateLimited(`reviews:${ip}`)) {
    return NextResponse.json({ ok: false, error: "Trop d'envois récents. Réessayez dans quelques minutes." }, { status: 429 });
  }

  // JSON (sans photo) ou formulaire multipart (photo facultative)
  let body: unknown;
  let photo: Buffer | undefined;
  try {
    if ((req.headers.get("content-type") ?? "").includes("multipart/form-data")) {
      if (Number(req.headers.get("content-length") ?? 0) > MAX_PUBLIC_PHOTO + 200_000) {
        return NextResponse.json({ ok: false, error: "Photo trop lourde (5 Mo maximum)." }, { status: 413 });
      }
      const fd = await req.formData();
      body = { name: fd.get("name"), role: fd.get("role"), rating: fd.get("rating"), message: fd.get("message"), consent: fd.get("consent") === "true", website: fd.get("website") };
      const f = fd.get("photo");
      if (f instanceof File && f.size > 0) {
        if (f.size > MAX_PUBLIC_PHOTO) return NextResponse.json({ ok: false, error: "Photo trop lourde (5 Mo maximum)." }, { status: 413 });
        photo = Buffer.from(await f.arrayBuffer());
      }
    } else {
      body = await req.json();
    }
  } catch {
    return NextResponse.json({ ok: false, error: "Requête invalide." }, { status: 400 });
  }

  // Honeypot : un robot a rempli le champ caché → réponse « ok » sans rien enregistrer
  if (typeof body === "object" && body && "website" in body && (body as { website?: string }).website) {
    return NextResponse.json({ ok: true });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Certains champs sont invalides.", fields: parsed.error.flatten().fieldErrors }, { status: 422 });
  }

  const { name, role, rating, message } = parsed.data;
  try {
    await getReviewStore().create({ name, role: role || undefined, rating, message, consent: true, photo });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof UploadError) return NextResponse.json({ ok: false, error: e.message, fields: { photo: [e.message] } }, { status: 422 });
    console.error("[reviews] enregistrement impossible :", e instanceof Error ? e.message : e);
    const msg = e instanceof MailConfigError ? "Le service d'envoi n'est pas configuré." : "L'envoi a échoué.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
