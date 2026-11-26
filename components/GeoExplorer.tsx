import conferences from "@/data/conferences.json";
import map from "@/data/map.json";
import { congoPct, worldPct, worldXY } from "@/lib/geo";
import CongoMap from "./CongoMap";
import MapExplorer, { type MapPlace } from "./MapExplorer";
import WorldMap from "./WorldMap";

/** Assemble la carte interactive : calcule les positions (serveur) puis délègue l'interaction au client. */
export default function GeoExplorer() {
  const worldPlaces: MapPlace[] = map.world.places.map((p) => ({
    id: p.id,
    name: p.name,
    sub: p.country,
    tag: p.tag,
    text: p.text,
    action: "action" in p ? (p as { action?: string }).action : undefined,
    ...worldPct(p.lon, p.lat),
  }));
  const congoPlaces: MapPlace[] = map.congo.places.map((p) => ({ id: p.id, name: p.name, text: p.text, ...congoPct(p.lon, p.lat) }));

  // Arcs en courbe entre les lieux (unités de la grille du monde)
  const byId = Object.fromEntries(map.world.places.map((p) => [p.id, worldXY(p.lon, p.lat)]));
  const arcs = map.world.arcs.map(([a, b]) => {
    const A = byId[a], B = byId[b];
    const cx = (A.x + B.x) / 2, cy = Math.min(A.y, B.y) - Math.hypot(B.x - A.x, B.y - A.y) * 0.35;
    return `M${A.x} ${A.y}Q${cx} ${cy} ${B.x} ${B.y}`;
  });

  const names = conferences.countries.map((c) => c.name).join(", ");
  return (
    <MapExplorer
      worldNode={<WorldMap visited={conferences.countries.map((c) => c.code)} arcs={arcs} label={`Carte : ${names}`} />}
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
