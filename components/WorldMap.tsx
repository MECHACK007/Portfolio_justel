import dots from "@/data/world-dots.json";
import InViewFlag from "./InViewFlag";

/**
 * Carte du monde « en points » en SVG pur (~22 Ko, aucune librairie).
 * Les pays de `visited` (codes ISO alpha-2) s'illuminent l'un après l'autre
 * quand la carte entre à l'écran ; `arcs` (chemins SVG en unités de la grille)
 * relient les lieux. Rendu serveur ; seul InViewFlag est client.
 */
export default function WorldMap({ visited, label, arcs = [] }: { visited: string[]; label: string; arcs?: string[] }) {
  const countries = dots.countries as Record<string, string>;
  const set = new Set(visited);
  const base = Object.entries(countries)
    .filter(([code]) => !set.has(code))
    .map(([, d]) => d)
    .join("");

  return (
    <InViewFlag>
      <svg viewBox={`0 0 ${dots.width} ${dots.height}`} role="img" aria-label={label} className="h-auto w-full">
        <path d={base} fill="none" stroke="#F4A9B8" strokeOpacity="0.55" strokeWidth="0.7" strokeLinecap="round" />
        {visited.map((code, i) =>
          countries[code] ? (
            <path
              key={code}
              d={countries[code]}
              className="country-lit"
              style={{ "--i": i } as React.CSSProperties}
              fill="none"
              stroke="#D6336C"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
          ) : null,
        )}
        {arcs.map((d, i) => (
          <path
            key={i}
            d={d}
            className="country-lit"
            style={{ "--i": visited.length + i } as React.CSSProperties}
            fill="none"
            stroke="#C9A24D"
            strokeWidth="0.35"
            strokeDasharray="1 1.1"
            strokeLinecap="round"
          />
        ))}
      </svg>
    </InViewFlag>
  );
}
