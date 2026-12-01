import fs from "node:fs/promises";
import path from "node:path";
import { and, desc, eq } from "drizzle-orm";
import gallery from "../data/gallery.json";
import testimonials from "../data/testimonials.json";
import conferences from "../data/conferences.json";
import { getDb, t } from "../server/db";
import { audit } from "../server/services/audit";
import { galleryKeyExists, storePhoto } from "../server/services/gallery";
import { parseVideoUrl } from "../shared/video";
import { SECTIONS } from "../shared/sections";
import { SECTION_FILES, toStored } from "../server/services/sections";

/**
 * Importe dans la base le contenu d'origine du site (data/*.json) : photos et vidéos de la galerie,
 * témoignages, conférences et les 8 rubriques du site. Ensuite tout se gère depuis l'admin.
 * Rejouable sans doublon (clé d'origine). Usage : npm run import-content
 */
type Photo = { src: string; alt: string; cat?: string; pos?: string };
type Video = { title: string; youtubeId: string; src: string };
type Evt = { year: string; name: string; city: string; country: string; role: string; theme?: string };

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL manquant.");
  const db = getDb();
  const report = { photos: 0, videos: 0, temoignages: 0, conferences: 0, rubriques: 0, ignores: [] as string[] };

  // 1. Photos : retraitées comme un envoi depuis l'admin (WebP, métadonnées supprimées, aperçu flou)
  for (const p of gallery.photos as Photo[]) {
    const cle = `site:${p.src}`;
    if (await galleryKeyExists(cle)) continue;
    const file = path.join(process.cwd(), "public", p.src);
    try {
      await storePhoto(await fs.readFile(file), { legende: p.alt, categorie: p.cat ?? null, position: p.pos ?? null, cle });
      report.photos++;
    } catch (e) {
      report.ignores.push(`photo ${p.src} : ${e instanceof Error ? e.message : e}`);
    }
  }

  // 2. Vidéos : seulement celles qui ont un vrai lien (les exemples sans lien ne sont pas importés)
  for (const v of gallery.videos as Video[]) {
    const url = v.youtubeId ? `https://www.youtube.com/watch?v=${v.youtubeId}` : v.src;
    const ok = url ? parseVideoUrl(url) : null;
    if (!ok) {
      report.ignores.push(`vidéo « ${v.title} » : aucun lien YouTube/Vimeo/Facebook (exemple)`);
      continue;
    }
    const cle = `site:video:${ok.url}`;
    if (await galleryKeyExists(cle)) continue;
    const [last] = await db.select({ o: t.galleryItems.ordre }).from(t.galleryItems).orderBy(desc(t.galleryItems.ordre)).limit(1);
    await db.insert(t.galleryItems).values({ type: "video", url: ok.url, legende: v.title.slice(0, 300), cle, ordre: (last?.o ?? 0) + 1 });
    report.videos++;
  }

  // 3. Témoignages (insérés du dernier au premier : le premier du fichier reste le plus récent, donc affiché en tête)
  const items = testimonials.items as { quote: string; name: string; role?: string; rating?: number }[];
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    const cle = `site:temoignage:${i}`;
    const [exists] = await db.select({ id: t.testimonials.id }).from(t.testimonials).where(eq(t.testimonials.cle, cle)).limit(1);
    if (exists) continue;
    await db.insert(t.testimonials).values({
      nom: it.name.slice(0, 120),
      organisation: (it.role ?? "").slice(0, 150),
      texte: it.quote.slice(0, 1500),
      rating: Math.min(5, Math.max(1, Math.round(it.rating ?? 5))),
      cle,
    });
    report.temoignages++;
  }

  // 4. Conférences (date au 1er janvier de l'année indiquée)
  for (const e of conferences.events as unknown as Evt[]) {
    const date = new Date(Date.UTC(Number(e.year) || new Date().getUTCFullYear(), 0, 1));
    const [exists] = await db.select({ id: t.conferences.id }).from(t.conferences).where(and(eq(t.conferences.evenement, e.name), eq(t.conferences.date, date))).limit(1);
    if (exists) continue;
    await db.insert(t.conferences).values({ date, evenement: e.name, ville: e.city, pays: e.country, role: e.role ?? "", theme: e.theme ?? "" });
    report.conferences++;
  }

  // 5. Rubriques du site (expertises, réalisations, distinctions, partenaires, formations, programmes, parcours, univers)
  for (const def of SECTIONS) {
    const items = SECTION_FILES[def.id] ?? [];
    for (let i = 0; i < items.length; i++) {
      const cle = `site:${def.id}:${i}`;
      const [exists] = await db.select({ id: t.siteItems.id, data: t.siteItems.data }).from(t.siteItems).where(eq(t.siteItems.cle, cle)).limit(1);
      if (exists) {
        // Élément déjà en base : on ne touche à rien, sauf à ajouter les images d'origine qui lui manquent (ex. logos des institutions)
        const cur = JSON.parse(exists.data) as Record<string, unknown>;
        const src = toStored(def, items[i]) as Record<string, unknown>;
        const missing = def.fields.filter((f) => (f.type === "image" || f.type === "images") && cur[f.key] === undefined && src[f.key] !== undefined);
        if (missing.length) {
          for (const f of missing) cur[f.key] = src[f.key];
          await db.update(t.siteItems).set({ data: JSON.stringify(cur) }).where(eq(t.siteItems.id, exists.id));
          report.rubriques++;
        }
        continue;
      }
      await db.insert(t.siteItems).values({ section: def.id, data: JSON.stringify(toStored(def, items[i])), ordre: i + 1, cle });
      report.rubriques++;
    }
  }

  await audit(null, "import_contenu", `${report.photos} photo(s), ${report.videos} vidéo(s), ${report.temoignages} témoignage(s), ${report.conferences} conférence(s), ${report.rubriques} élément(s) de rubriques`, "script");
  console.log("Import terminé :");
  console.log(`  photos       ${report.photos}`);
  console.log(`  vidéos       ${report.videos}`);
  console.log(`  témoignages  ${report.temoignages}`);
  console.log(`  conférences  ${report.conferences}`);
  console.log(`  rubriques    ${report.rubriques}`);
  if (report.ignores.length) console.log("Non importé :\n  - " + report.ignores.join("\n  - "));
  console.log("Pensez à reconstruire le site (npm run build) pour que les pages publiques affichent le contenu de la base.");
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
