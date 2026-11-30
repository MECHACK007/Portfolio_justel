import sharp from "sharp";
import { eq } from "drizzle-orm";
import { getDb, t } from "../server/db";
import { storage } from "../server/storage";
import { recompress, type ImageProfile } from "../server/storage/image";

/**
 * Recompresse les images déjà envoyées avec les réglages actuels (taille max, WebP adaptatif).
 * Même nom de fichier (aucun lien ne change) ; une image n'est remplacée que si elle devient plus légère.
 * Usage : npm run optimize-images
 */
const ko = (n: number) => `${Math.round(n / 1024)} Ko`;

async function main() {
  const db = getDb();
  const jobs = new Map<string, { profile: ImageProfile; galleryId?: number }>();

  for (const r of await db.select({ id: t.galleryItems.id, url: t.galleryItems.url }).from(t.galleryItems).where(eq(t.galleryItems.type, "photo"))) {
    jobs.set(r.url, { profile: "photo", galleryId: r.id });
  }
  for (const r of await db.select({ data: t.siteItems.data }).from(t.siteItems)) {
    const data = JSON.parse(r.data) as Record<string, unknown>;
    for (const [key, v] of Object.entries(data)) {
      const m = typeof v === "string" && v.match(/^\/media\/([a-f0-9]{32}\.webp)$/);
      if (m && !jobs.has(m[1])) jobs.set(m[1], { profile: /logo/i.test(key) ? "logo" : "photo" });
    }
  }

  let before = 0;
  let after = 0;
  for (const [name, job] of jobs) {
    const file = await storage().get(name);
    if (!file) {
      console.log(`  absent      ${name}`);
      continue;
    }
    const smaller = await recompress(file.data, job.profile);
    before += file.data.length;
    if (smaller.length < file.data.length * 0.97) {
      await storage().put(name, smaller, "image/webp");
      after += smaller.length;
      if (job.galleryId) {
        const meta = await sharp(smaller).metadata();
        await db.update(t.galleryItems).set({ width: meta.width, height: meta.height }).where(eq(t.galleryItems.id, job.galleryId));
      }
      console.log(`  compressée  ${name}  ${ko(file.data.length)} → ${ko(smaller.length)}`);
    } else {
      after += file.data.length;
      console.log(`  déjà légère ${name}  ${ko(file.data.length)}`);
    }
  }
  console.log(`\n${jobs.size} image(s) : ${ko(before)} → ${ko(after)} (${before ? Math.round((1 - after / before) * 100) : 0} % de moins)`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
