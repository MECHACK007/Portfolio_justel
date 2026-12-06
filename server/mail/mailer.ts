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

/**
 * Avis d'un visiteur : notification à Do-Justel pour MODÉRATION (rien n'est publié automatiquement).
 * `saved` = l'avis est déjà enregistré dans l'admin (Témoignages → À examiner) ; sinon le bloc JSON à copier est fourni.
 */
export async function sendReviewForModeration(r: { name: string; role?: string; rating: number; message: string; hasPhoto?: boolean }, saved = false) {
  const t = transporter();
  const plainStars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
  const role = r.role?.trim();
  const link = `${base()}/admin/temoignages?type=attente`;
  const snippet = JSON.stringify({ quote: r.message, name: r.name, role: r.role || "", rating: r.rating }, null, 2);
  const initial = esc(r.name.trim().charAt(0).toUpperCase() || "?");

  const how = saved
    ? `Cet avis est <strong>enregistré dans votre espace admin</strong> et reste <strong>masqué</strong> du site tant que vous ne l'avez pas publié. Un clic sur « Publier sur le site » suffit.`
    : `Pour le publier, ajoutez ce bloc dans <code>data/testimonials.json</code> (liste <code>items</code>) :<pre style="margin:10px 0 0;padding:14px;background:${C.blush};border-radius:12px;font-size:12px;line-height:1.5;white-space:pre-wrap;color:${C.text}">${esc(snippet)}</pre>`;

  await t.sendMail({
    from: process.env.MAIL_FROM!,
    to: process.env.MAIL_TO!,
    subject: `Nouvel avis ${plainStars} — ${r.name}`,
    text: `Nouvel avis reçu depuis le site (NON publié)\n\nNote : ${plainStars} (${r.rating}/5)\nNom : ${r.name}\nFonction : ${role || "—"}\n\n${r.message}\n\n${saved ? `Examiner et publier : ${link}` : `Pour le publier, ajoutez ce bloc dans data/testimonials.json (liste "items") :\n${snippet}`}\n`,
    html: emailLayout({
      preheader: `${r.rating}/5 — ${r.name} : ${r.message.slice(0, 100)}`,
      eyebrow: "Avis à examiner",
      title: "Un visiteur a laissé un avis",
      body: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px"><tr>
          <td width="64" valign="middle"><table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td width="52" height="52" align="center" valign="middle" bgcolor="${C.petal}" style="width:52px;height:52px;border-radius:26px;background:${C.petal};font-family:'Helvetica Neue',Arial,sans-serif;font-size:22px;font-weight:800;color:${C.magenta}">${initial}</td></tr></table></td>
          <td valign="middle" style="font-family:'Helvetica Neue',Arial,sans-serif">
            <div style="font-size:18px;font-weight:800;color:${C.plum}">${esc(r.name)}</div>
            <div style="font-size:14px;color:${C.muted}">${role ? esc(role) : "Fonction non précisée"}</div>
          </td>
          <td align="right" valign="middle" style="white-space:nowrap">${starsHtml(r.rating, 24)}</td>
        </tr></table>
        ${quoteBox(r.message)}
        <p style="margin:18px 0 0"><span style="display:inline-block;padding:6px 14px;border-radius:999px;background:${C.petal};font-size:12px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:${C.magenta}">⏳ En attente de votre validation</span></p>
        ${saved ? emailButton(link, "Examiner et publier") : ""}`,
      note: how,
    }),
    attachments: [logoAttachment],
  });
}
