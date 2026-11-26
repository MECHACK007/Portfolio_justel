import nodemailer from "nodemailer";
import type { ContactInput } from "./contact-schema";

/**
 * Envoi SMTP. Le fournisseur (Brevo, Gmail, Resend, Hostinger…) ne dépend
 * que des variables d'environnement : SMTP_HOST, SMTP_PORT, SMTP_SECURE,
 * SMTP_USER, SMTP_PASS, MAIL_FROM, MAIL_TO (+ SEND_AUTOREPLY).
 */
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export class MailConfigError extends Error {}

function transporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !process.env.MAIL_TO || !process.env.MAIL_FROM) {
    throw new MailConfigError("Configuration SMTP incomplète (voir .env.example).");
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true", // true = port 465 ; false = STARTTLS (587)
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

export async function sendContactEmails(d: ContactInput) {
  const t = transporter();
  const from = process.env.MAIL_FROM!;
  const to = process.env.MAIL_TO!;
  const phone = d.phone || "—";

  // 1) Email reçu par Do-Justel. Reply-To = visiteur.
  await t.sendMail({
    from,
    to,
    replyTo: `"${d.name.replace(/"/g, "")}" <${d.email}>`,
    subject: `[Portfolio] ${d.reason} — ${d.name}`,
    text: `Nouveau message depuis le portfolio\n\nMotif : ${d.reason}\nNom : ${d.name}\nEmail : ${d.email}\nTéléphone : ${phone}\n\n${d.message}\n`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#2B1B24">
      <h2 style="color:#D6336C;margin:0 0 12px">Nouveau message — ${esc(d.reason)}</h2>
      <table style="width:100%;border-collapse:collapse;font-size:15px">
        <tr><td style="padding:6px 0;color:#777;width:110px">Nom</td><td>${esc(d.name)}</td></tr>
        <tr><td style="padding:6px 0;color:#777">Email</td><td><a href="mailto:${esc(d.email)}">${esc(d.email)}</a></td></tr>
        <tr><td style="padding:6px 0;color:#777">Téléphone</td><td>${esc(phone)}</td></tr>
      </table>
      <div style="margin-top:16px;padding:16px;background:#FFF5F7;border-radius:12px;white-space:pre-wrap;line-height:1.6">${esc(d.message)}</div>
      <p style="color:#999;font-size:12px">Répondez directement à cet email : la réponse ira au visiteur.</p></div>`,
  });

  // 2) Confirmation automatique au visiteur (désactivable)
  if (process.env.SEND_AUTOREPLY !== "false") {
    await t.sendMail({
      from,
      to: d.email,
      subject: "Votre message a bien été reçu — Do-Justel PIANDA",
      text: `Bonjour ${d.name},\n\nMerci pour votre message. Je l'ai bien reçu et je vous répondrai dès que possible.\n\nDo-Justel PIANDA`,
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#2B1B24;line-height:1.6">
        <h2 style="color:#D6336C">Merci ${esc(d.name)} !</h2>
        <p>Votre message a bien été reçu. Je vous répondrai dès que possible.</p>
        <p style="color:#777">— Do-Justel PIANDA</p></div>`,
    });
  }
}

/** Avis d'un visiteur : envoyé par email à Do-Justel pour MODÉRATION (rien n'est publié automatiquement). */
export async function sendReviewForModeration(r: { name: string; role?: string; rating: number; message: string }) {
  const t = transporter();
  const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
  const role = r.role || "—";
  const snippet = JSON.stringify({ quote: r.message, name: r.name, role: r.role || "", rating: r.rating }, null, 2);

  await t.sendMail({
    from: process.env.MAIL_FROM!,
    to: process.env.MAIL_TO!,
    subject: `[Avis à modérer] ${stars} — ${r.name}`,
    text: `Nouvel avis reçu depuis le site (NON publié)\n\nNote : ${stars} (${r.rating}/5)\nNom : ${r.name}\nFonction : ${role}\n\n${r.message}\n\n--- Pour le publier, ajoutez ce bloc dans data/testimonials.json (liste "items") :\n${snippet}\n`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#2B1B24">
      <h2 style="color:#D6336C;margin:0 0 4px">Nouvel avis à modérer</h2>
      <p style="margin:0 0 12px;color:#777">Il n'est PAS publié sur le site.</p>
      <p style="font-size:22px;color:#C9A24D;margin:0">${stars}</p>
      <p><strong>${esc(r.name)}</strong><br><span style="color:#777">${esc(role)}</span></p>
      <div style="padding:16px;background:#FFF5F7;border-radius:12px;white-space:pre-wrap;line-height:1.6">${esc(r.message)}</div>
      <p style="margin-top:18px;color:#555;font-size:13px">Pour le publier, ajoutez ce bloc dans <code>data/testimonials.json</code> (liste <code>items</code>) :</p>
      <pre style="background:#f4f4f4;padding:12px;border-radius:8px;font-size:12px;white-space:pre-wrap">${esc(snippet)}</pre></div>`,
  });
}
