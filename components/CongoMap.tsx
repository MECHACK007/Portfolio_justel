import congo from "@/data/congo-dots.json";

/** Carte de points du Congo (pays voisins en retrait). SVG pur, rendu serveur. */
export default function CongoMap({ label }: { label: string }) {
  return (
    <svg viewBox={`0 0 ${congo.width} ${congo.height}`} role="img" aria-label={label} className="h-auto w-full">
      <path d={congo.others} fill="none" stroke="#F4A9B8" strokeOpacity="0.4" strokeWidth="0.7" strokeLinecap="round" />
      <path d={congo.congo} fill="none" stroke="#F4A9B8" strokeWidth="0.85" strokeLinecap="round" />
    </svg>
  );
}
