import { NextResponse } from "next/server";
import { adminOrNull } from "@/server/auth/session";
import { searchCities, searchCountries } from "@/server/services/places";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Recherche de pays / villes pour les listes déroulantes de l'admin. Réservé aux administrateurs connectés (2FA comprise). */
export async function GET(req: Request) {
  if (!(await adminOrNull())) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  const sp = new URL(req.url).searchParams;
  const q = (sp.get("q") ?? "").slice(0, 60);
  const res = NextResponse.json(
    sp.get("type") === "city" ? { items: searchCities((sp.get("cc") ?? "").slice(0, 2), q) } : { items: searchCountries(q) },
  );
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
