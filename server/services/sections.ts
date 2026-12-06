import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { dbConfigured, getDb, t } from "@/server/db";
import { storage } from "@/server/storage";
import { processImage, UploadError, type ImageProfile } from "@/server/storage/image";
import { SECTIONS, sectionById, textToField, type SectionDef } from "@/shared/sections";
import expertise from "@/data/expertise.json";
import realisations from "@/data/realisations.json";
import distinctions from "@/data/distinctions.json";
import partenaires from "@/data/partenaires.json";
import formations from "@/data/formations.json";
import programmes from "@/data/programmes.json";
import journey from "@/data/journey.json";
import universes from "@/data/universes.json";
import initiatives from "@/data/initiatives.json";
import conferences from "@/data/conferences.json";
import map from "@/data/map.json";
import ambassadrices from "@/data/ambassadrices.json";
import albums from "@/data/albums.json";

// Lieux de la carte du monde : on y ajoute le code pays (CG, SN…) d'après la liste des pays de conferences.json
const worldPlaces = map.world.places.map((p) => ({ ...p, code: conferences.countries.find((c) => c.name === p.country)?.code ?? "" }));

/** Contenu d'origine (fichiers du site) : sert à l'import et de secours si la base est indisponible. */
export const SECTION_FILES: Record<string, unknown[]> = {
  expertise: expertise.items,
  realisations: realisations.items,
  distinctions: distinctions.items,
  partenaires: partenaires.items,
  formations: formations.items,
  programmes: programmes.items,
  journey: journey.items,
  universes: universes.items,
  initiatives: initiatives.items,
  ambassadrices: ambassadrices.items,
  albums: albums.items,
  themes: conferences.themes,
  institutions: conferences.logos,
  lieux: worldPlaces,
  localites: map.congo.places,
};

type Json = Record<string, unknown>;
export type SectionRow = { id: number; data: Json; ordre: number; publie: boolean };

const parse = (s: string): Json => {
  try {
    const v = JSON.parse(s);
    return v && typeof v === "object" ? (v as Json) : { text: String(v) };
  } catch {
    return {};
  }
};
const LISTS = new Set(["list", "paragraphs", "pairs", "stats", "images"]);
/**
 * Forme publique d'un élément : une rubrique « scalaire » (réalisations) redevient une simple chaîne ;
 * les champs facultatifs laissés vides deviennent [] (listes) ou "" (textes) pour que l'affichage ne casse jamais.
 * Les images et cases à cocher vides restent absentes (le site teste leur présence).
 */
function toPublic(def: SectionDef, d: Json) {
  if (def.scalar) return String(d.text ?? "");
  const out: Json = { ...d };
  for (const f of def.fields) {
    if (out[f.key] !== undefined || f.type === "image" || f.type === "bool") continue; // « images » vide -> []
    out[f.key] = LISTS.has(f.type) ? [] : "";
  }
  return out;
}
/** Forme stockée : une chaîne devient { text }. */
export const toStored = (def: SectionDef, item: unknown): Json => (def.scalar ? { text: String(item) } : (item as Json));

/**
 * Éléments publiés d'une rubrique, dans l'ordre, sous leur forme d'origine.
 * Base = source unique dès qu'elle contient la rubrique ; sinon (base absente, injoignable ou rubrique jamais importée)
 * les fichiers du site prennent le relais.
 */
export async function getSectionItems<T = Json>(id: string): Promise<T[]> {
  const def = sectionById(id);
  const fallback = (SECTION_FILES[id] ?? []) as T[];
  if (!def || !dbConfigured()) return fallback;
  try {
    const db = getDb();
    const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(t.siteItems).where(eq(t.siteItems.section, id));
    if (Number(n) === 0) return fallback;
    const rows = await db
      .select({ data: t.siteItems.data })
      .from(t.siteItems)
      .where(and(eq(t.siteItems.section, id), eq(t.siteItems.publie, true)))
      .orderBy(asc(t.siteItems.ordre), asc(t.siteItems.id));
    return rows.map((r) => toPublic(def, parse(r.data)) as T);
  } catch (e) {
    console.error(`[sections] ${id} : base injoignable, repli sur les fichiers du site :`, e instanceof Error ? e.message : e);
    return fallback;
  }
}

/** Tous les éléments d'une rubrique (admin : publiés et masqués). */
export async function listSectionRows(id: string): Promise<SectionRow[]> {
  const rows = await getDb()
    .select()
    .from(t.siteItems)
    .where(eq(t.siteItems.section, id))
    .orderBy(asc(t.siteItems.ordre), asc(t.siteItems.id));
  return rows.map((r) => ({ id: r.id, data: parse(r.data), ordre: r.ordre, publie: r.publie }));
}

/** Nombre d'éléments par rubrique : publiés (ce que voit le public) et masqués. */
export async function sectionCounts() {
  const rows = await getDb()
    .select({ section: t.siteItems.section, publie: t.siteItems.publie, n: sql<number>`count(*)` })
    .from(t.siteItems)
    .groupBy(t.siteItems.section, t.siteItems.publie);
  return SECTIONS.map((s) => {
    const mine = rows.filter((r) => r.section === s.id);
    const imported = mine.length > 0;
    const pub = Number(mine.find((r) => r.publie)?.n ?? 0);
    const hidden = Number(mine.find((r) => !r.publie)?.n ?? 0);
    // Rubrique jamais importée : le site affiche encore les fichiers d'origine
    return { id: s.id, label: s.label, total: imported ? pub : (SECTION_FILES[s.id]?.length ?? 0), hidden, imported };
  });
}

export async function nextSectionOrder(id: string) {
  const [last] = await getDb().select({ o: t.siteItems.ordre }).from(t.siteItems).where(eq(t.siteItems.section, id)).orderBy(desc(t.siteItems.ordre)).limit(1);
  return (last?.o ?? 0) + 1;
}

/** Image d'une rubrique : retraitée (WebP, métadonnées supprimées), servie par /media. */
async function storeImage(file: File, profile: ImageProfile) {
  const img = await processImage(Buffer.from(await file.arrayBuffer()), profile);
  await storage().put(img.name, img.data, "image/webp");
  return `/media/${img.name}`;
}

export class SectionFormError extends Error {}

/**
 * Formulaire -> données de l'élément, validées selon le schéma de la rubrique.
 * 1) champs texte + champs obligatoires vérifiés AVANT tout traitement d'image (rien n'est stocké si le formulaire est incomplet) ;
 * 2) images : nouveau fichier `<clé>__file`, sinon valeur actuelle `<clé>` (case `<clé>__remove` pour l'enlever).
 * Renvoie aussi les fichiers créés, à supprimer par l'appelant si l'enregistrement échoue ensuite.
 */
export async function formToItem(def: SectionDef, fd: FormData): Promise<{ data: Json; created: string[]; auto: string[] }> {
  const out: Json = {};
  const missing = (key: string) => out[key] === undefined || out[key] === "";

  for (const f of def.fields) {
    if (f.type === "image" || f.type === "images") continue;
    const v = textToField(f, String(fd.get(f.key) ?? ""));
    if (f.type === "url" && typeof v === "string" && !/^https:\/\/[^\s]+$/.test(v)) throw new SectionFormError(`${f.label} : lien https:// attendu.`);
    if (v !== undefined && !(f.type === "bool" && v === false)) out[f.key] = v;
    if (f.required && missing(f.key)) throw new SectionFormError(`Le champ « ${f.label} » est obligatoire.`);
  }

  // Identifiants d'adresse laissés vides : générés à partir du nom / du titre
  const auto: string[] = [];
  for (const f of def.fields) {
    if (f.type === "slug" && f.slugFrom && !out[f.key] && typeof out[f.slugFrom] === "string") {
      const v = textToField(f, String(out[f.slugFrom]));
      if (v) {
        out[f.key] = v;
        auto.push(f.key);
      }
    }
  }

  const created: string[] = [];
  try {
    for (const f of def.fields) {
      if (f.type === "images") {
        // Album : photos conservées (cochées « retirer » exclues) puis nouvelles photos, dans l'ordre
        const removed = new Set(fd.getAll(`${f.key}__remove`).map(String));
        const list = fd
          .getAll(f.key)
          .map((v) => String(v).trim())
          .filter((v) => v && !removed.has(v) && /^\/?[\w\-./]+$/.test(v) && !v.includes(".."))
          .map((v) => v.slice(0, 300));
        const files = fd.getAll(`${f.key}__file`).filter((x): x is File => x instanceof File && x.size > 0);
        if (list.length + files.length > 60) throw new SectionFormError(`${f.label} : 60 photos au maximum par album.`);
        for (const file of files) {
          try {
            const src = await storeImage(file, "photo");
            created.push(src.replace("/media/", ""));
            list.push(src);
          } catch (e) {
            throw new SectionFormError(e instanceof UploadError ? `${f.label} (${file.name}) : ${e.message}` : `${f.label} (${file.name}) : image illisible.`);
          }
        }
        if (list.length) out[f.key] = list;
        if (f.required && !list.length) throw new SectionFormError(`Le champ « ${f.label} » est obligatoire.`);
        continue;
      }
      if (f.type !== "image") continue;
      const file = fd.get(`${f.key}__file`);
      if (file instanceof File && file.size > 0) {
        try {
          const src = await storeImage(file, /logo/i.test(f.key) ? "logo" : "photo");
          created.push(src.replace("/media/", ""));
          out[f.key] = src;
        } catch (e) {
          throw new SectionFormError(e instanceof UploadError ? `${f.label} : ${e.message}` : `${f.label} : image illisible.`);
        }
      } else if (fd.get(`${f.key}__remove`) !== "on") {
        const cur = String(fd.get(f.key) ?? "").trim();
        // Seuls les chemins internes sont acceptés (jamais une URL externe)
        if (cur && /^\/?[\w\-./]+$/.test(cur) && !cur.includes("..")) out[f.key] = cur.slice(0, 300);
      }
      if (f.required && missing(f.key)) throw new SectionFormError(`Le champ « ${f.label} » est obligatoire.`);
    }
  } catch (e) {
    await discardImages(created);
    throw e;
  }
  return { data: out, created, auto };
}

/** Supprime des images tout juste stockées (enregistrement abandonné). */
export async function discardImages(names: string[]) {
  for (const n of names) await storage().remove(n).catch(() => {});
}

/** L'identifiant d'adresse (slug) doit rester unique dans la rubrique. */
export async function slugTaken(def: SectionDef, data: Json, exceptId?: number) {
  const slugField = def.fields.find((f) => f.type === "slug");
  if (!slugField) return null;
  const rows = await listSectionRows(def.id);
  const clash = rows.some((r) => r.id !== exceptId && r.data[slugField.key] === data[slugField.key]);
  return clash ? slugField.label : null;
}

/** Identifiant généré automatiquement : ajoute -2, -3… s'il existe déjà dans la rubrique. */
export async function uniqueAutoSlug(def: SectionDef, key: string, data: Json, exceptId?: number) {
  const rows = await listSectionRows(def.id);
  const used = new Set(rows.filter((r) => r.id !== exceptId).map((r) => r.data[key]));
  const base = String(data[key]);
  let v = base;
  for (let i = 2; used.has(v) && i < 100; i++) v = `${base}-${i}`;
  data[key] = v;
}
