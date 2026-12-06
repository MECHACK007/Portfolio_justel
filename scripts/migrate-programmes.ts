import fs from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import gallery from "../data/gallery.json";
import testimonials from "../data/testimonials.json";
import { getDb, t } from "../server/db";
import { audit } from "../server/services/audit";
import { galleryKeyExists, storePhoto } from "../server/services/gallery";
import { SECTIONS } from "../shared/sections";
import { SECTION_FILES, toStored } from "../server/services/sections";

/**
 * Migration ciblée (pas l'import complet) :
 *  1. rubrique « Programmes » : remplace les lignes de la base par les 7 programmes de data/programmes.json
 *     (les anciennes lignes sont d'abord sauvegardées dans backups/) ;
 *  2. galerie : ajoute UNIQUEMENT les nouvelles séries de photos (Academy, Nana, On arrive chez vous, Top School, Kinkala) ;
 *  3. témoignages : ajoute les deux témoignages WomanCode (avec photo).
 * Rejouable sans doublon. `--dry` : affiche ce qui serait fait, sans rien écrire.
 */
const DRY = process.argv.includes("--dry");
const NEW_PHOTOS = /^\/images\/(programmes\/(academy|nana|arrive)\/|gallery\/(top-school|kinkala)-)/;

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL manquant.");
  const db = getDb();

  // 1. Programmes
  const def = SECTIONS.find((s) => s.id === "programmes")!;
  const items = SECTION_FILES.programmes;
  const old = await db.select().from(t.siteItems).where(eq(t.siteItems.section, "programmes"));
  console.log(`Programmes : ${old.length} ligne(s) en base -> ${items.length} programme(s) du fichier`);
  if (!DRY) {
    const dir = path.resolve("backups");
    await fs.mkdir(dir, { recursive: true });
    const file = path.join(dir, `programmes-avant-migration-${new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19)}.json`);
    await fs.writeFile(file, JSON.stringify(old, null, 2), "utf8");
    console.log(`  sauvegarde des anciennes lignes : ${file}`);
    await db.delete(t.siteItems).where(eq(t.siteItems.section, "programmes"));
    for (let i = 0; i < items.length; i++) {
      await db.insert(t.siteItems).values({ section: "programmes", data: JSON.stringify(toStored(def, items[i])), ordre: i + 1, cle: `site:programmes:${i}` });
    }
  }

  // 2. Galerie : nouvelles séries uniquement
  const photos = (gallery.photos as { src: string; alt: string; cat?: string; pos?: string }[]).filter((p) => NEW_PHOTOS.test(p.src));
  let added = 0;
  let skipped = 0;
  const errors: string[] = [];
  for (const p of photos) {
    const cle = `site:${p.src}`;
    if (await galleryKeyExists(cle)) {
      skipped++;
      continue;
    }
    if (DRY) {
      added++;
      continue;
    }
    try {
      await storePhoto(await fs.readFile(path.join(process.cwd(), "public", p.src)), { legende: p.alt, categorie: p.cat ?? null, position: p.pos ?? null, cle });
      added++;
    } catch (e) {
      errors.push(`${p.src} : ${e instanceof Error ? e.message : e}`);
    }
  }
  console.log(`Galerie : ${added} photo(s) à ajouter / ajoutée(s), ${skipped} déjà en base${errors.length ? `, ${errors.length} erreur(s)` : ""}`);
  for (const e of errors) console.log("  - " + e);

  // 3. Témoignages avec photo
  const withPhoto = (testimonials.items as { quote: string; name: string; role?: string; rating?: number; photo?: string }[]).filter((i) => i.photo);
  let tAdded = 0;
  for (let i = withPhoto.length - 1; i >= 0; i--) {
    const it = withPhoto[i];
    const cle = `site:temoignage-photo:${it.name}`;
    const [exists] = await db.select({ id: t.testimonials.id }).from(t.testimonials).where(eq(t.testimonials.cle, cle)).limit(1);
    if (exists) continue;
    tAdded++;
    if (!DRY) await db.insert(t.testimonials).values({ nom: it.name.slice(0, 120), organisation: (it.role ?? "").slice(0, 150), texte: it.quote.slice(0, 1500), rating: it.rating ?? 5, photo: it.photo, cle });
  }
  console.log(`Témoignages : ${tAdded} à ajouter / ajouté(s)`);

  if (!DRY) await audit(null, "migration_programmes", `${items.length} programme(s), ${added} photo(s), ${tAdded} témoignage(s)`, "script");
  console.log(DRY ? "\n(simulation : rien n'a été écrit)" : "\nMigration terminée.");
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
