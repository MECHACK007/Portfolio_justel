import fs from "node:fs/promises";
import path from "node:path";
import { SAFE_NAME, storage } from "../server/storage";

/**
 * Envoie les images du dossier local /uploads vers le stockage en ligne (Cloudflare R2 ou autre S3).
 * À lancer une fois, après avoir renseigné STORAGE_DRIVER=s3 et les variables S3_* dans .env.local.
 * Rejouable : un fichier déjà présent est simplement remplacé par le même contenu.
 * Usage : npm run upload-media
 */
async function main() {
  if (process.env.STORAGE_DRIVER !== "s3") throw new Error("STORAGE_DRIVER=s3 requis (voir .env.example) : sinon les fichiers resteraient en local.");
  for (const k of ["S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"]) {
    if (!process.env[k]) throw new Error(`${k} manquant dans .env.local.`);
  }
  const dir = path.resolve(process.env.UPLOAD_DIR ?? path.join(process.cwd(), "uploads"));
  const names = (await fs.readdir(dir).catch(() => [])).filter((n) => SAFE_NAME.test(n));
  if (!names.length) {
    console.log(`Aucune image à envoyer dans ${dir}.`);
    return;
  }
  const s = storage();
  let ok = 0;
  for (const n of names) {
    const data = await fs.readFile(path.join(dir, n));
    await s.put(n, data, "image/webp");
    // Contrôle : le fichier doit être relisible depuis le stockage en ligne
    const back = await s.get(n);
    if (!back || back.data.length !== data.length) throw new Error(`Envoi incomplet pour ${n}.`);
    ok++;
    console.log(`  ✓ ${n} (${Math.round(data.length / 1024)} Ko)`);
  }
  console.log(`\n${ok} image(s) envoyée(s) vers le bucket « ${process.env.S3_BUCKET} ».`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
