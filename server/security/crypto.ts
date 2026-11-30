import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
/** Jeton aléatoire de 32 octets (256 bits), encodé base64url. */
export const randomToken = () => randomBytes(32).toString("base64url");

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function secret(name: "SESSION_SECRET" | "ENCRYPTION_KEY"): string {
  const v = process.env[name];
  if (!v || v.length < 32) throw new Error(`${name} manquant ou trop court (32 caractères minimum).`);
  return v;
}

export const hmac = (data: string) => createHmac("sha256", secret("SESSION_SECRET")).update(data).digest("base64url");

/** ENCRYPTION_KEY : 64 caractères hexadécimaux (32 octets). Générer : openssl rand -hex 32 */
function key(): Buffer {
  const k = Buffer.from(secret("ENCRYPTION_KEY"), "hex");
  if (k.length !== 32) throw new Error("ENCRYPTION_KEY doit contenir 64 caractères hexadécimaux (openssl rand -hex 32).");
  return k;
}

/** AES-256-GCM : sortie « iv.tag.chiffré » en base64url. */
export function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}

export function decrypt(payload: string): string {
  const [iv, tag, data] = payload.split(".").map((p) => Buffer.from(p, "base64url"));
  const d = createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString("utf8");
}
