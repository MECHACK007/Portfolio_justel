/**
 * Classes de style de l'admin. Fichier SANS "use client" : une constante exportée d'un module client
 * devient une référence client (et non un texte) quand une page serveur l'importe.
 */
export const inputCls =
  "w-full rounded-xl border border-plum/15 bg-blush/40 px-3.5 py-2.5 text-base font-normal outline-none transition-[border-color,background-color,box-shadow] placeholder:text-plum/35 hover:border-plum/30 focus:border-rose-deep focus:bg-white focus:ring-4 focus:ring-rose-deep/10";
export const btnCls =
  "inline-flex items-center justify-center gap-2 rounded-full bg-rose-deep px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-rose-deep/25 transition-all hover:-translate-y-px hover:bg-plum hover:shadow-plum/25 disabled:pointer-events-none disabled:opacity-60";
export const btnGhostCls =
  "inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-plum ring-1 ring-plum/15 transition-colors hover:text-rose-deep hover:ring-rose-deep/50 disabled:pointer-events-none disabled:opacity-40";
export const btnDangerCls =
  "inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-red-700 ring-1 ring-red-200 transition-colors hover:bg-red-50 hover:ring-red-300 disabled:pointer-events-none disabled:opacity-60";
/** Champ compact (cartes de la galerie). */
export const inputSmCls =
  "w-full rounded-lg border border-plum/15 bg-blush/40 px-2.5 py-1.5 text-sm font-normal outline-none transition-colors placeholder:text-plum/35 hover:border-plum/30 focus:border-rose-deep focus:bg-white focus:ring-2 focus:ring-rose-deep/10";
/** Bouton icône carré (actions des cartes). */
export const iconBtnCls =
  "grid h-8 w-8 shrink-0 place-items-center rounded-lg text-plum/60 ring-1 ring-plum/10 transition-colors hover:text-rose-deep hover:ring-rose-deep/40 disabled:pointer-events-none disabled:opacity-30";

/**
 * Vignette légère : passe par l'optimiseur d'images de Next (redimensionnée, AVIF/WebP, mise en cache)
 * au lieu de charger le fichier d'origine en pleine taille. Les SVG sont affichés tels quels.
 * `w` doit faire partie des tailles autorisées par Next (16…384, 640, 750, 828, 1080…).
 */
export const thumbUrl = (src: string, w: 128 | 256 | 384 | 640 = 384) =>
  src.endsWith(".svg") ? src : `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=70`;
