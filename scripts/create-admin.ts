import readline from "node:readline";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { admins } from "../server/db/schema";

/**
 * Crée (ou réinitialise le mot de passe de) l'unique compte admin. Aucune inscription publique n'existe.
 * Usage : npm run create-admin   (email : variable ADMIN_EMAIL, ou saisi ; mot de passe saisi, jamais en argument)
 */
function ask(question: string, hidden = false): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      const w = (rl as unknown as { _writeToOutput: (s: string) => void });
      w._writeToOutput = (s: string) => {
        if (s.includes(question)) process.stdout.write(s);
      };
    }
    rl.question(question, (a) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(a);
    });
  });
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL manquant.");
  const email = (process.env.ADMIN_EMAIL || (await ask("Email de l'administratrice : "))).trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Email invalide.");
  const password = await ask("Mot de passe (8 caractères minimum) : ", true);
  const confirm = await ask("Confirmez le mot de passe : ", true);
  if (password !== confirm) throw new Error("Les mots de passe diffèrent.");
  if (password.length < 8 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password))
    throw new Error("Mot de passe trop faible : 8 caractères minimum avec minuscules, majuscules et chiffres.");

  const conn = await mysql.createConnection({
    uri: process.env.DATABASE_URL,
    timezone: "Z",
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false" } : undefined,
  });
  await conn.query("SET time_zone = '+00:00'"); // dates en UTC
  const db = drizzle(conn);
  const passwordHash = await bcrypt.hash(password, 12);
  const [existing] = await db.select({ id: admins.id }).from(admins).where(eq(admins.email, email)).limit(1);
  if (existing) {
    await db.update(admins).set({ passwordHash }).where(eq(admins.id, existing.id));
    console.log("Mot de passe mis à jour (la 2FA existante est conservée).");
  } else {
    await db.insert(admins).values({ email, passwordHash });
    console.log("Compte créé. La 2FA sera à configurer à la première connexion sur /admin/login.");
  }
  await conn.end();
}
main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
