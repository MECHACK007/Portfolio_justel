import { NextResponse } from "next/server";
import { contactSchema } from "@/shared/schemas/contact";
import { MailConfigError, sendContactEmails } from "@/server/mail/mailer";
import { isRateLimited } from "@/server/services/rate-limit";
import { ipFrom, sameOrigin } from "@/server/security/request";

// Runtime Node.js (Nodemailer ne fonctionne pas en Edge) ; seule route dynamique du site.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return NextResponse.json({ ok: false, error: "Requête refusée." }, { status: 403 });
  const ip = ipFrom(req.headers);
  if (await isRateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "Trop de messages envoyés. Réessayez dans quelques minutes." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Requête invalide." }, { status: 400 });
  }

  // Honeypot : un robot a rempli le champ caché → on répond "ok" sans rien envoyer
  if (typeof body === "object" && body && "website" in body && (body as { website?: string }).website) {
    return NextResponse.json({ ok: true });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Certains champs sont invalides.", fields: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  try {
    await sendContactEmails(parsed.data);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[contact] envoi impossible :", e instanceof Error ? e.message : e);
    const msg = e instanceof MailConfigError ? "Le service d'envoi n'est pas configuré." : "L'envoi a échoué.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
