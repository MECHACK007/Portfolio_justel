import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Recherche de pays et de villes pour les formulaires de l'admin (Lieux d'intervention, Localités au Congo).
 * Données : GeoNames « cities5000 » (villes de plus de 5 000 habitants), licence CC BY 4.0 — https://www.geonames.org
 * Fichier compact : { "CG": [["Brazzaville", latitude, longitude], …], … }, villes triées de la plus peuplée à la moins peuplée.
 */
type Row = [string, number, number];
let dataCache: Record<string, Row[]> | null = null;
/** Lu une seule fois, à la première recherche (le fichier pèse 2 Mo : on ne l'embarque pas dans le code). */
const load = () => (dataCache ??= JSON.parse(readFileSync(path.join(process.cwd(), "server", "data", "places.json"), "utf8")) as Record<string, Row[]>);

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[-'’]/g, " ")
    .trim();

const regionNames = new Intl.DisplayNames(["fr"], { type: "region" });
const countryName = (code: string) => {
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
};

let countriesCache: { code: string; name: string; key: string }[] | null = null;
const countries = () =>
  (countriesCache ??= Object.keys(load())
    .map((code) => ({ code, name: countryName(code), key: fold(countryName(code)) }))
    .sort((a, b) => a.name.localeCompare(b.name, "fr")));

export type CountryHit = { code: string; name: string };
export type CityHit = { name: string; lat: number; lon: number };

/** Pays dont le nom (en français) commence par — ou contient — la saisie. */
export function searchCountries(q: string, limit = 30): CountryHit[] {
  const k = fold(q);
  const all = countries();
  const hits = !k ? all : [...all.filter((c) => c.key.startsWith(k)), ...all.filter((c) => !c.key.startsWith(k) && c.key.includes(k))];
  return hits.slice(0, limit).map(({ code, name }) => ({ code, name }));
}

/** Villes d'un pays (code ISO à 2 lettres) : les plus peuplées d'abord quand la saisie est vide. */
export function searchCities(cc: string, q: string, limit = 30): CityHit[] {
  const rows = load()[cc.toUpperCase()] ?? [];
  const k = fold(q);
  const hits = !k ? rows : [...rows.filter((r) => fold(r[0]).startsWith(k)), ...rows.filter((r) => !fold(r[0]).startsWith(k) && fold(r[0]).includes(k))];
  return hits.slice(0, limit).map(([name, lat, lon]) => ({ name, lat, lon }));
}
