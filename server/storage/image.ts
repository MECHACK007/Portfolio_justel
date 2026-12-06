import "server-only";
import { randomBytes } from "node:crypto";
import sharp, { type Sharp } from "sharp";
import bmp from "bmp-js";
import heicConvert from "heic-convert";

/** Taille maximale d'une image envoyée (photos de téléphone récentes comprises). */
export const MAX_UPLOAD = 20 * 1024 * 1024;

export class UploadError extends Error {}

type Kind = "jpeg" | "png" | "webp" | "gif" | "tiff" | "avif" | "heic" | "bmp" | "svg";

/** Type réel d'après le contenu du fichier (l'extension et le type déclarés sont ignorés). */
function sniff(b: Buffer): Kind | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  if (b.subarray(0, 4).toString("ascii") === "GIF8") return "gif";
  if (b.subarray(0, 4).equals(Buffer.from([0x49, 0x49, 0x2a, 0x00])) || b.subarray(0, 4).equals(Buffer.from([0x4d, 0x4d, 0x00, 0x2a]))) return "tiff";
  if (b.subarray(0, 2).toString("ascii") === "BM") return "bmp";
  // Conteneur ISO « ftyp » : AVIF (lu directement) ou HEIC/HEIF des iPhone (converti)
  if (b.subarray(4, 8).toString("ascii") === "ftyp") {
    const brands = b.subarray(8, Math.min(b.length, 64)).toString("latin1");
    if (/avi[fs]/.test(brands)) return "avif";
    if (/hei[cmsx]|hev[cmsx]|mif1|msf1/.test(brands)) return "heic";
  }
  const head = b.subarray(0, 1024).toString("utf8").replace(/^﻿/, "").trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(head)) return "svg";
  return null;
}

/**
 * SVG : rendu en image fixe (aucun script exécuté). On refuse ceux qui pointent vers des ressources
 * externes ou des fichiers (entités XML, <image> ou liens non internes), qui pourraient lire le disque du serveur.
 */
function assertSafeSvg(b: Buffer) {
  const s = b.toString("utf8");
  if (/<!ENTITY/i.test(s) || /<image[\s>]/i.test(s) || /(?:xlink:)?href\s*=\s*["'](?!#|data:image\/)/i.test(s) || /url\(\s*["']?(?!#|data:image\/)/i.test(s))
    throw new UploadError("Ce SVG fait référence à des fichiers externes : exportez-le en PNG ou en SVG autonome.");
}

/** Convertit les formats que sharp ne lit pas lui-même. */
async function toSharpInput(input: Buffer, kind: Kind): Promise<Sharp> {
  const opts = { limitInputPixels: 100_000_000 };
  if (kind === "heic") {
    const jpg = await heicConvert({ buffer: input, format: "JPEG", quality: 0.92 });
    return sharp(Buffer.from(jpg), opts);
  }
  if (kind === "bmp") {
    const img = bmp.decode(input);
    const rgb = Buffer.alloc(img.width * img.height * 3);
    for (let i = 0, j = 0; i < img.data.length; i += 4, j += 3) {
      rgb[j] = img.data[i + 3]; // R (bmp-js renvoie A, B, G, R)
      rgb[j + 1] = img.data[i + 2]; // G
      rgb[j + 2] = img.data[i + 1]; // B
    }
    return sharp(rgb, { ...opts, raw: { width: img.width, height: img.height, channels: 3 } });
  }
  if (kind === "svg") {
    assertSafeSvg(input);
    return sharp(input, { ...opts, density: 300 }); // rendu net des logos vectoriels
  }
  return sharp(input, { ...opts, animated: false }); // GIF animé : première image
}

/** Profils de compression : taille maximale (plus grand côté) et poids visé. */
export const IMAGE_PROFILES = {
  /** Photos (galerie, programmes) : nettes en plein écran, légères à charger. */
  photo: { max: 1920, target: 350 * 1024 },
  /** Logos et pictogrammes : affichés petits. */
  logo: { max: 800, target: 80 * 1024 },
  /** Portraits d'avis et de témoignages : petits cercles, légers. */
  avatar: { max: 640, target: 60 * 1024 },
} as const;
export type ImageProfile = keyof typeof IMAGE_PROFILES;

/** Qualités WebP essayées dans l'ordre jusqu'à passer sous le poids visé. */
const QUALITIES = [78, 70, 62, 55, 48];

/**
 * Compresse une image déjà décodée : redimensionnement, puis WebP de plus en plus compressé
 * tant que le fichier dépasse le poids visé (les photos très détaillées restent ainsi légères).
 */
async function compress(img: Sharp, profile: ImageProfile) {
  const { max, target } = IMAGE_PROFILES[profile];
  const resized = await img
    .rotate() // applique l'orientation EXIF avant de supprimer les métadonnées
    .resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
    .raw() // pixels bruts : une seule compression (WebP), sans réencodage intermédiaire
    .toBuffer({ resolveWithObject: true });
  const raw = { raw: { width: resized.info.width, height: resized.info.height, channels: resized.info.channels } };
  let best: { data: Buffer; width: number; height: number } | null = null;
  for (const quality of QUALITIES) {
    const { data, info } = await sharp(resized.data, raw)
      .webp({ quality, effort: 6, smartSubsample: true, alphaQuality: 80 })
      .toBuffer({ resolveWithObject: true });
    best = { data, width: info.width, height: info.height };
    if (data.length <= target) break;
  }
  return best!;
}

/**
 * Accepte toutes les images courantes (JPEG, PNG, WebP, GIF, TIFF, AVIF, HEIC/HEIF d'iPhone, BMP, SVG).
 * Retraitement obligatoire : rotation EXIF appliquée puis métadonnées (EXIF/GPS) supprimées, compression WebP
 * adaptée au profil (photo ou logo), nom aléatoire, aperçu flou pour le chargement.
 */
export async function processImage(input: Buffer, profile: ImageProfile = "photo") {
  if (input.length > MAX_UPLOAD) throw new UploadError("Image trop lourde (20 Mo maximum).");
  const kind = sniff(input);
  if (!kind) throw new UploadError("Ce fichier n'est pas une image reconnue (JPEG, PNG, WebP, GIF, HEIC, AVIF, TIFF, BMP ou SVG).");
  try {
    const { data, width, height } = await compress(await toSharpInput(input, kind), profile);
    // Aperçu flou (~20 px) affiché pendant le chargement de la vraie image
    const tiny = await sharp(data).resize(20, 20, { fit: "inside" }).webp({ quality: 40 }).toBuffer();
    const blur = `data:image/webp;base64,${tiny.toString("base64")}`;
    return { data, width, height, blur, name: `${randomBytes(16).toString("hex")}.webp` };
  } catch (e) {
    if (e instanceof UploadError) throw e;
    console.error("[image]", kind, e instanceof Error ? e.message : e);
    throw new UploadError("Image illisible ou corrompue.");
  }
}

/** Recompresse une image déjà stockée (même profil, même nom) : utilisé par « npm run optimize-images ». */
export async function recompress(stored: Buffer, profile: ImageProfile = "photo") {
  return (await compress(sharp(stored, { limitInputPixels: 100_000_000 }), profile)).data;
}
