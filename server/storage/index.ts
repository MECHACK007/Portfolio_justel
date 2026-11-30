import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export interface StorageProvider {
  put(name: string, data: Buffer, contentType: string): Promise<void>;
  get(name: string): Promise<{ data: Buffer; contentType: string } | null>;
  remove(name: string): Promise<void>;
}

/** Noms de fichiers générés par l'application uniquement (jamais fournis par l'utilisateur). */
export const SAFE_NAME = /^[a-f0-9]{32}\.webp$/;
const assertName = (n: string) => {
  if (!SAFE_NAME.test(n)) throw new Error("Nom de fichier invalide.");
};

/** Dossier /uploads hors de public/, servi uniquement par la route contrôlée /media/[name]. */
class LocalStorage implements StorageProvider {
  private dir = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? path.join(process.cwd(), "uploads"));
  async put(name: string, data: Buffer) {
    assertName(name);
    await fs.mkdir(this.dir, { recursive: true });
    await fs.writeFile(path.join(this.dir, name), data, { mode: 0o640 });
  }
  async get(name: string) {
    assertName(name);
    try {
      return { data: await fs.readFile(path.join(this.dir, name)), contentType: "image/webp" };
    } catch {
      return null;
    }
  }
  async remove(name: string) {
    assertName(name);
    await fs.rm(path.join(this.dir, name), { force: true });
  }
}

/** S3 compatible (Cloudflare R2 : S3_ENDPOINT=https://<id>.r2.cloudflarestorage.com, S3_REGION=auto). */
class S3Storage implements StorageProvider {
  private bucket = process.env.S3_BUCKET ?? "";
  private client = new S3Client({
    region: process.env.S3_REGION ?? "auto",
    endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "", secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "" },
  });
  async put(name: string, data: Buffer, contentType: string) {
    assertName(name);
    await this.client.send(new PutObjectCommand({ Bucket: this.bucket, Key: name, Body: data, ContentType: contentType }));
  }
  async get(name: string) {
    assertName(name);
    try {
      const r = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: name }));
      return { data: Buffer.from(await r.Body!.transformToByteArray()), contentType: r.ContentType ?? "image/webp" };
    } catch {
      return null;
    }
  }
  async remove(name: string) {
    assertName(name);
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: name }));
  }
}

let cached: StorageProvider | undefined;
export function storage(): StorageProvider {
  return (cached ??= process.env.STORAGE_DRIVER === "s3" ? new S3Storage() : new LocalStorage());
}
