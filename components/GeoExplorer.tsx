import conferences from "@/data/conferences.json";
import map from "@/data/map.json";
import { congoPct, worldPct, worldXY } from "@/shared/geo";
import { getSectionItems } from "@/server/services/sections";

type WorldPlace = { id: string; name: string; country: string; code?: string; tag?: string; text: string; lon: number; lat: number; action?: string };
type CongoPlace = { id: string; name: string; text: string; lon: number; lat: number };
import CongoMap from "./CongoMap";
import MapExplorer, { type MapPlace } from "./MapExplorer";
import WorldMap from "./WorldMap";

/**
 * Assemble la carte interactive : calcule les positions (serveur) puis délègue l'interaction au client.
 * Lieux et localités viennent des rubriques « Lieux d'intervention » et « Localités au Congo » (admin).
 */
export default async function GeoExplorer() {
  const [world, congo] = await Promise.all([getSectionItems<WorldPlace>("lieux"), getSectionItems<CongoPlace>("localites")]);
  const worldPlaces: MapPlace[] = world.map((p) => ({
    id: p.id,
    name: p.name,
    sub: p.country,
    tag: p.tag,
    text: p.text,
    action: p.action || undefined,
    ...worldPct(p.lon, p.lat),
  }));
  const congoPlaces: MapPlace[] = congo.map((p) => ({ id: p.id, name: p.name, text: p.text, ...congoPct(p.lon, p.lat) }));

  // Arcs en courbe entre les lieux (unités de la grille du monde)
  // Arcs : de la ville de base (celle qui ouvre la carte du Congo, sinon la première) vers chaque autre lieu
  const base = world.find((p) => p.action === "congo") ?? world[0];
  const arcs = world
    .filter((p) => base && p.id !== base.id)
    .map((p) => {
    const A = worldXY(base.lon, base.lat), B = worldXY(p.lon, p.lat);
    const cx = (A.x + B.x) / 2, cy = Math.min(A.y, B.y) - Math.hypot(B.x - A.x, B.y - A.y) * 0.35;
    return `M${A.x} ${A.y}Q${cx} ${cy} ${B.x} ${B.y}`;
  });

  // Pays colorés : ceux des lieux (code renseigné), sinon la liste d'origine
  const coded = world.filter((p) => p.code);
  const visited = coded.length ? [...new Set(coded.map((p) => p.code!.toUpperCase()))] : conferences.countries.map((c) => c.code);
  const names = coded.length ? [...new Set(world.map((p) => p.country))].join(", ") : conferences.countries.map((c) => c.name).join(", ");
  return (
    <MapExplorer
      worldNode={<WorldMap visited={visited} arcs={arcs} label={`Carte : ${names}`} />}
      congoNode={<CongoMap label={map.congo.title} />}
      worldPlaces={worldPlaces}
      congoPlaces={congoPlaces}
      hint={map.hint}
      congoTitle={map.congo.title}
      congoIntro={map.congo.intro}
      back={map.congo.back}
      action={map.congo.action}
    />
  );
}
