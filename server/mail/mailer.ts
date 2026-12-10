import "server-only";
import nodemailer from "nodemailer";
import type { ContactInput } from "@/shared/schemas/contact";
import { C, emailButton, emailLayout, esc as escHtml, infoRow, logoAttachment, quoteBox, starsHtml } from "./template";

/**
 * Envoi SMTP. Le fournisseur (Brevo, Gmail, Resend, Hostinger…) ne dépend
 * que des variables d'environnement : SMTP_HOST, SMTP_PORT, SMTP_SECURE,
 * SMTP_USER, SMTP_PASS, MAIL_FROM, MAIL_TO (+ SEND_AUTOREPLY).
 * Tous les e-mails du site passent par le gabarit commun de ./template.ts (logo, couleurs, bouton).
 */
export const esc = escHtml;

export class MailConfigError extends Error {}

export function transporter() {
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

const base = () => (process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const P = "margin:0 0 16px";

export async function sendContactEmails(d: ContactInput) {
  const t = transporter();
  const from = process.env.MAIL_FROM!;
  const to = process.env.MAIL_TO!;
  const phone = d.phone || "—";

  // 1) E-mail reçu par Do-Justel. Reply-To = visiteur.
  await t.sendMail({
    from,
    to,
    replyTo: `"${d.name.replace(/"/g, "")}" <${d.email}>`,
    subject: `[Portfolio] ${d.reason} — ${d.name}`,
    text: `Nouveau message depuis le portfolio\n\nMotif : ${d.reason}\nNom : ${d.name}\nEmail : ${d.email}\nTéléphone : ${phone}\n\n${d.message}\n\nRépondez directement à cet e-mail : la réponse ira au visiteur.`,
    html: emailLayout({
      preheader: `${d.name} vous écrit : ${d.message.slice(0, 90)}`,
      eyebrow: "Nouveau message",
      title: d.reason,
      body: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px">
          ${infoRow("Nom", `<strong>${esc(d.name)}</strong>`)}
          ${infoRow("E-mail", `<a href="mailto:${esc(d.email)}" style="color:${C.magenta};text-decoration:none;font-weight:600">${esc(d.email)}</a>`)}
          ${infoRow("Téléphone", esc(phone))}
        </table>
        ${quoteBox(d.message)}
        ${emailButton(`mailto:${d.email}?subject=${encodeURIComponent("Re: " + d.reason)}`, "Répondre")}`,
      note: "Vous pouvez aussi répondre directement à cet e-mail : la réponse sera envoyée au visiteur.",
    }),
    attachments: [logoAttachment],
  });

  // 2) Confirmation automatique au visiteur (désactivable)
  if (process.env.SEND_AUTOREPLY !== "false") {
    await t.sendMail({
      from,
      to: d.email,
      subject: "Votre message a bien été reçu — Do-Justel PIANDA",
      text: `Bonjour ${d.name},\n\nMerci pour votre message. Je l'ai bien reçu et je vous répondrai dès que possible.\n\nDo-Justel PIANDA`,
      html: emailLayout({
        preheader: "Merci, votre message est bien arrivé. Je vous réponds très vite.",
        eyebrow: "Message reçu",
        title: `Merci ${d.name.split(" ")[0]} !`,
        body: `<p style="${P}">Votre message est bien arrivé jusqu'à moi, et j'en suis très heureuse.</p>
          <p style="${P}">Je le lis avec attention et <strong>je vous réponds dès que possible</strong>.</p>
          <p style="margin:22px 0 10px;font-size:12px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:${C.muted}">Rappel de votre message</p>
          ${quoteBox(d.message)}
          <p style="margin:26px 0 0">À très vite,<br><strong style="color:${C.plum}">Do-Justel PIANDA</strong></p>`,
      }),
      attachments: [logoAttachment],
    });
  }
}
