import { NextResponse } from "next/server";
import { isRateLimited } from "@/server/services/rate-limit";
import { ipFrom, sameOrigin } from "@/server/security/request";
import { MailConfigError } from "@/server/mail/mailer";
import { reviewSchema } from "@/shared/schemas/review";
import { getReviewStore } from "@/server/services/reviews/store";

// Runtime Node.js ; route dynamique (comme /api/contact).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return NextResponse.json({ ok: false, error: "Requête refusée." }, { status: 403 });
  const ip = ipFrom(req.headers);
  if (await isRateLimited(`reviews:${ip}`)) {
    return NextResponse.json({ ok: false, error: "Trop d'envois récents. Réessayez dans quelques minutes." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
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
    await getReviewStore().create({ name, role: role || undefined, rating, message, consent: true });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[reviews] enregistrement impossible :", e instanceof Error ? e.message : e);
    const msg = e instanceof MailConfigError ? "Le service d'envoi n'est pas configuré." : "L'envoi a échoué.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
