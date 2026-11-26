"use client";

import { useEffect, useState } from "react";
import { m } from "framer-motion";

export type MapPlace = { id: string; name: string; sub?: string; tag?: string; text: string; x: number; y: number; action?: string };

type Props = {
  worldNode: React.ReactNode;
  congoNode: React.ReactNode;
  worldPlaces: MapPlace[];
  congoPlaces: MapPlace[];
  hint: string;
  congoTitle: string;
  congoIntro: string;
  back: string;
  action: string;
};

/**
 * Carte interactive : points cliquables (clavier compris) qui affichent la ville ou le lieu.
 * Le point « Brazzaville » ouvre un zoom sur les 8 localités du Congo.
 * Les cartes SVG sont rendues côté serveur et passées en props.
 */
export default function MapExplorer({ worldNode, congoNode, worldPlaces, congoPlaces, hint, congoTitle, congoIntro, back, action }: Props) {
  const [view, setView] = useState<"world" | "congo">("world");
  const [selected, setSelected] = useState<string | null>(null);

  const places = view === "world" ? worldPlaces : congoPlaces;
  const current = places.find((p) => p.id === selected) ?? null;

  // Échap désélectionne
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const go = (v: "world" | "congo") => {
    setView(v);
    setSelected(null);
  };

  const small = view === "congo";

  return (
    <div>
      {/* Carte + points */}
      <m.div key={view} className="relative" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, ease: "easeOut" }}>
        {view === "world" ? worldNode : <div className="mx-auto max-w-md">{congoNode}</div>}
        <div className={`absolute inset-0 ${small ? "mx-auto max-w-md" : ""}`}>
          {places.map((p) => {
            const on = p.id === selected;
            return (
              <button
                key={p.id}
                type="button"
                aria-label={`${p.name}${p.sub ? `, ${p.sub}` : ""}`}
                aria-pressed={on}
                onClick={() => setSelected(on ? null : p.id)}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                className="group absolute z-10 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
              >
                <span aria-hidden="true" className="pin-ring absolute h-4 w-4 rounded-full bg-rose-deep" />
                <span
                  aria-hidden="true"
                  className={`relative block rounded-full ring-2 ring-white transition-transform duration-300 ${
                    on ? "h-4 w-4 scale-125 bg-gold" : `${small ? "h-3 w-3" : "h-3.5 w-3.5"} bg-rose-deep group-hover:scale-125`
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute bottom-full mb-0.5 whitespace-nowrap rounded-full bg-plum px-3 py-1 text-xs font-semibold text-blush shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 ${
                    on ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {p.name}
                </span>
              </button>
            );
          })}
        </div>
      </m.div>

      {/* Liste des lieux (alternative clavier / mobile) */}
      <ul className="mt-5 flex flex-wrap justify-center gap-2" aria-label="Lieux">
        {places.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => setSelected(p.id === selected ? null : p.id)}
              aria-pressed={p.id === selected}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                p.id === selected ? "bg-rose-deep text-white" : "bg-petal text-plum hover:bg-rose-soft/60"
              }`}
            >
              {p.name}
            </button>
          </li>
        ))}
      </ul>

      {/* Détail du lieu */}
      <div className="mt-5 min-h-[7.5rem]" aria-live="polite">
        {view === "congo" && (
          <button type="button" onClick={() => go("world")} className="mb-3 text-sm font-semibold text-rose-deep hover:underline">
            {back}
          </button>
        )}
        {current ? (
          <m.div
            key={current.id + view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="rounded-2xl border border-rose-soft/50 bg-gradient-to-br from-blush to-petal/70 p-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="font-display text-2xl font-semibold">{current.name}</h3>
              {current.sub && <span className="text-sm text-plum/70">{current.sub}</span>}
              {current.tag && <span className="rounded-full bg-rose-deep/10 px-3 py-1 text-xs font-semibold text-rose-deep">{current.tag}</span>}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-plum/80">{current.text}</p>
            {current.action === "congo" && view === "world" && (
              <button type="button" onClick={() => go("congo")} className="btn btn-primary mt-4 !px-5 !py-2.5 !text-sm">
                {action} <span aria-hidden="true">→</span>
              </button>
            )}
          </m.div>
        ) : (
          <p className="rounded-2xl border border-dashed border-rose-soft/70 p-5 text-center text-sm text-plum/70">
            {view === "congo" ? congoIntro : hint}
            {view === "congo" && <span className="mt-1 block font-semibold text-plum">{congoTitle}</span>}
          </p>
        )}
      </div>
    </div>
  );
}
