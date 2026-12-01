import "server-only";
import { cookies } from "next/headers";

/** Page admin demandée avant la connexion (ex. le lien d'un e-mail) : posée par proxy.ts, relue une seule fois après la 2FA. */
export const NEXT_COOKIE = "djp_next";

/** Chemin interne à l'admin uniquement : jamais d'adresse externe, de « // » ni de « .. ». */
const SAFE = /^\/admin(\/[A-Za-z0-9_\-.~%]+)*(\?[A-Za-z0-9_\-.~%=&]*)?$/;
export const isSafeAdminPath = (p: string) => p.length <= 200 && SAFE.test(p) && !p.includes("..");

/** Lit puis supprime la page demandée ; sinon le tableau de bord. */
export async function takeNextPath(): Promise<string> {
  const jar = await cookies();
  const v = jar.get(NEXT_COOKIE)?.value;
  if (v) jar.delete({ name: NEXT_COOKIE, path: "/admin" });
  let path = "";
  try {
    path = v ? decodeURIComponent(v) : "";
  } catch {
    path = ""; // valeur de cookie illisible : on ignore
  }
  return path && isSafeAdminPath(path) ? path : "/admin";
}
