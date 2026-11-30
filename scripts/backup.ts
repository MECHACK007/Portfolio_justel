import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

/**
 * Sauvegarde MySQL : mysqldump compressé dans /backups, rotation des 14 dernières. Usage : npm run backup
 * Le mot de passe passe par MYSQL_PWD (jamais dans la ligne de commande).
 */
const KEEP = 14;

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL manquant.");
  const u = new URL(process.env.DATABASE_URL);
  const dir = path.resolve(process.env.BACKUP_DIR ?? "backups");
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19);
  const file = path.join(dir, `portfolio-${stamp}.sql.gz`);

  const dump = spawn(
    "mysqldump",
    ["--single-transaction", "--no-tablespaces", "--routines", `--host=${u.hostname}`, `--port=${u.port || "3306"}`, `--user=${decodeURIComponent(u.username)}`, u.pathname.slice(1)],
    { env: { ...process.env, MYSQL_PWD: decodeURIComponent(u.password) }, stdio: ["ignore", "pipe", "inherit"] },
  );
  const exited = new Promise<number>((res) => dump.on("close", (c) => res(c ?? 1)));
  await pipeline(dump.stdout, createGzip({ level: 9 }), fs.createWriteStream(file, { mode: 0o600 }));
  if ((await exited) !== 0) {
    fs.rmSync(file, { force: true });
    throw new Error("mysqldump a échoué (outil installé ? droits de l'utilisateur ?).");
  }
  const all = fs.readdirSync(dir).filter((f) => /^portfolio-.*\.sql\.gz$/.test(f)).sort();
  for (const old of all.slice(0, Math.max(0, all.length - KEEP))) fs.rmSync(path.join(dir, old));
  console.log(`Sauvegarde créée : ${file} (${all.length > KEEP ? KEEP : all.length} conservée(s))`);
}
main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
