import "server-only";
import { randomBytes } from "node:crypto";
import QRCode from "qrcode";
import { generateSecret, generateURI, verifySync } from "otplib";
import { decrypt, encrypt, sha256 } from "@/server/security/crypto";

const ISSUER = "Do-Justel PIANDA";
export const newSecret = () => generateSecret();
export const sealSecret = encrypt;
export function checkTotp(sealed: string, code: string): boolean {
  if (!/^\d{6}$/.test(code)) return false;
  try {
    return verifySync({ secret: decrypt(sealed), token: code, epochTolerance: 30 }).valid;
  } catch {
    return false;
  }
}
export async function qrFor(secret: string, email: string) {
  const uri = generateURI({ issuer: ISSUER, label: email, secret });
  return QRCode.toDataURL(uri, { margin: 1, width: 220 });
}

/** 10 codes de secours (format xxxxx-xxxxx) : renvoyés en clair une seule fois, stockés hachés. */
export function newBackupCodes(n = 10) {
  const plain = Array.from({ length: n }, () => {
    const h = randomBytes(5).toString("hex");
    return `${h.slice(0, 5)}-${h.slice(5)}`;
  });
  return { plain, hashes: plain.map((c) => sha256(c)) };
}
export const normalizeBackup = (c: string) => c.trim().toLowerCase();
