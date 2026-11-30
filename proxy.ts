import { NextResponse, type NextRequest } from "next/server";

/**
 * Première barrière sur /admin/* : sans cookie de session, retour à la connexion.
 * Ce n'est qu'un filtre rapide : CHAQUE page, route API et action revérifie la session côté serveur
 * (lib/auth/session.ts → requireAdmin), la base restant la seule source de vérité.
 */
const PUBLIC = [/^\/admin\/login$/, /^\/admin\/mot-de-passe-oublie$/, /^\/admin\/reinitialiser\/[^/]+$/];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const open = PUBLIC.some((r) => r.test(pathname));
  const hasCookie = req.cookies.has("__Host-djp_admin");
  const res = !open && !hasCookie ? NextResponse.redirect(new URL("/admin/login", req.url)) : NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = { matcher: ["/admin/:path*"] };
