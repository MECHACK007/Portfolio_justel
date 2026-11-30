import "server-only";
import { LOGO_PNG_BASE64, LOGO_SIZE } from "./logo-data";

/**
 * Gabarit commun des e-mails du site : logo Do-Justel, couleurs du site (prune, magenta, or, beige), bouton d'action.
 * Mise en page en tableaux + styles en ligne (seule méthode fiable dans Gmail, Outlook, Apple Mail…).
 * Le logo est joint en image intégrée (cid) : il s'affiche même quand l'e-mail est lu hors ligne ou sans image distante.
 */
export const C = { plum: "#1b1520", magenta: "#c8176f", rose: "#f06292", gold: "#c9a24d", blush: "#f6efe9", petal: "#fbe3ee", text: "#2b1b24", muted: "#7a6b75", line: "#eadfe6" };
const FONT = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Pièce jointe « logo » à passer dans sendMail({ attachments }). */
export const logoAttachment = {
  filename: "do-justel.png",
  content: Buffer.from(LOGO_PNG_BASE64, "base64"),
  contentType: "image/png",
  cid: "logo@dojustel",
  contentDisposition: "inline" as const,
};

/** Bouton d'action (magenta, arrondi). */
export const emailButton = (href: string, label: string) =>
  `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:28px 0 6px"><tr><td align="center" bgcolor="${C.magenta}" style="border-radius:999px;background:${C.magenta}">
    <a href="${esc(href)}" target="_blank" style="display:inline-block;padding:16px 34px;font-family:${FONT};font-size:15px;font-weight:700;letter-spacing:.3px;color:#ffffff;text-decoration:none;border-radius:999px">${esc(label)} &nbsp;→</a>
  </td></tr></table>`;

/** Étoiles de notation (or pour les points, gris clair pour le reste). */
export const starsHtml = (n: number, size = 30) =>
  [1, 2, 3, 4, 5].map((i) => `<span style="font-size:${size}px;line-height:1;color:${i <= n ? C.gold : "#e2d8c6"}">★</span>`).join("");

/** Ligne « libellé : valeur » (fiche d'informations). */
export const infoRow = (label: string, valueHtml: string) =>
  `<tr><td style="padding:9px 0;border-bottom:1px solid ${C.line};font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.muted};width:120px;vertical-align:top">${esc(label)}</td>
  <td style="padding:9px 0;border-bottom:1px solid ${C.line};font-family:${FONT};font-size:15px;color:${C.text};vertical-align:top">${valueHtml}</td></tr>`;

/** Encadré de citation (message d'un visiteur). */
export const quoteBox = (text: string) =>
  `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:6px 0 4px"><tr>
    <td width="5" bgcolor="${C.magenta}" style="background:${C.magenta};border-radius:6px"></td>
    <td bgcolor="${C.blush}" style="background:${C.blush};padding:20px 22px;border-radius:0 16px 16px 0;font-family:${SERIF};font-size:18px;line-height:1.65;color:${C.text};white-space:pre-wrap">${esc(text)}</td>
  </tr></table>`;

type Layout = {
  /** Texte d'aperçu affiché dans la liste des e-mails (invisible dans le message). */
  preheader: string;
  /** Petit libellé doré au-dessus du titre. */
  eyebrow: string;
  title: string;
  /** Contenu du message (HTML déjà échappé). */
  body: string;
  /** Mention en bas de la carte (facultatif). */
  note?: string;
};

/** Habille un message : en-tête avec logo, bandeau prune avec titre, corps, pied de page. */
export function emailLayout({ preheader, eyebrow, title, body, note }: Layout) {
  const year = new Date().getFullYear();
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${C.blush}" bgcolor="${C.blush}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${C.blush}">${esc(preheader)}&#847; &#847; &#847; &#847; &#847; &#847; &#847; &#847;</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${C.blush}" style="background:${C.blush}"><tr><td align="center" style="padding:28px 14px 36px">

  <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px">

    <!-- Logo -->
    <tr><td align="center" bgcolor="#ffffff" style="background:#ffffff;border-radius:28px 28px 0 0;padding:30px 20px 22px">
      <img src="cid:logo@dojustel" width="112" alt="Do-Justel PIANDA" style="display:block;border:0;width:112px;height:auto;margin:0 auto">
    </td></tr>
    <tr><td height="5" bgcolor="${C.magenta}" style="background:${C.magenta};background-image:linear-gradient(90deg,${C.magenta},${C.gold});font-size:0;line-height:0">&nbsp;</td></tr>

    <!-- Titre -->
    <tr><td bgcolor="${C.plum}" align="center" style="background:${C.plum};padding:40px 34px 38px">
      <p style="margin:0 0 12px;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:${C.gold}">${esc(eyebrow)}</p>
      <h1 style="margin:0;font-family:${FONT};font-size:30px;line-height:1.15;font-weight:800;color:#ffffff">${esc(title)}</h1>
    </td></tr>

    <!-- Corps -->
    <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:36px 34px 34px;font-family:${FONT};font-size:16px;line-height:1.65;color:${C.text}">
      ${body}
      ${note ? `<p style="margin:26px 0 0;padding-top:20px;border-top:1px solid ${C.line};font-size:13px;line-height:1.6;color:${C.muted}">${note}</p>` : ""}
    </td></tr>

    <!-- Pied -->
    <tr><td height="14" bgcolor="#ffffff" style="background:#ffffff;border-radius:0 0 28px 28px;font-size:0;line-height:0">&nbsp;</td></tr>
  </table>

  <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px"><tr><td align="center" style="padding:22px 20px 0;font-family:${FONT};font-size:12px;line-height:1.7;color:${C.muted}">
    <strong style="color:${C.plum}">Do-Justel PIANDA</strong> · Brazzaville, Congo<br>
    Message envoyé automatiquement depuis votre portfolio · © ${year}
  </td></tr></table>

</td></tr></table>
</body></html>`;
}

export { LOGO_SIZE };
