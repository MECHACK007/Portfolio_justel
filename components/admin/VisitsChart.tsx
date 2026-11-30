"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Point = { date: string; visitors: number; pageviews: number };

/** Couleurs validées (contraste, daltonisme) : magenta du site et violet du logo. */
const SERIES = [
  { key: "visitors", label: "Visiteurs", color: "#c8176f" },
  { key: "pageviews", label: "Pages vues", color: "#7b3fbf" },
] as const;

const H = 260;
const PAD = { top: 16, right: 12, bottom: 28, left: 40 };

const fmtDay = (d: string, long = false) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("fr-FR", long ? { weekday: "long", day: "numeric", month: "long" } : { day: "numeric", month: "short" });

/** Graduation « ronde » de l'axe vertical. */
function niceMax(v: number) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((m) => m >= v) ?? v;
}

/**
 * Courbe des visites par jour : deux séries sur un même axe (même unité), aire sous les visiteurs,
 * réticule + infobulle au survol, flèches du clavier pour parcourir les jours, tableau des données.
 */
export default function VisitsChart({ data }: { data: Point[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(720);
  const [i, setI] = useState<number | null>(null);

  // Largeur réelle du conteneur (graphique net à toutes les tailles)
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const max = useMemo(() => niceMax(Math.max(1, ...data.map((d) => Math.max(d.visitors, d.pageviews)))), [data]);
  const iw = w - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const x = (k: number) => PAD.left + (data.length <= 1 ? iw / 2 : (k / (data.length - 1)) * iw);
  const y = (v: number) => PAD.top + ih - (v / max) * ih;
  const line = (key: "visitors" | "pageviews") => data.map((d, k) => `${k ? "L" : "M"}${x(k).toFixed(1)},${y(d[key]).toFixed(1)}`).join(" ");
  const area = `${line("visitors")} L${x(data.length - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  const step = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(iw / 80)))); // ~1 étiquette tous les 80 px

  const pick = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || !data.length) return;
    const k = Math.round(((clientX - r.left - PAD.left) / iw) * (data.length - 1));
    setI(Math.min(data.length - 1, Math.max(0, k)));
  };
  const cur = i === null ? null : data[i];
  const tipLeft = i === null ? 0 : Math.min(Math.max(x(i), 90), w - 90);

  return (
    <div>
      {/* Légende (2 séries) */}
      <ul className="mb-3 flex flex-wrap gap-4 text-sm font-semibold text-plum/70">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span aria-hidden="true" className="h-[3px] w-5 rounded-full" style={{ background: s.color }} />
            {s.label}
          </li>
        ))}
      </ul>

      <div
        ref={box}
        className="relative touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-rose-deep/40 rounded-xl"
        tabIndex={0}
        role="img"
        aria-label={`Visiteurs et pages vues par jour sur ${data.length} jours. Utilisez les flèches gauche et droite pour parcourir les jours.`}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerLeave={() => setI(null)}
        onFocus={() => setI((v) => v ?? data.length - 1)}
        onBlur={() => setI(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setI((v) => Math.max(0, (v ?? data.length) - 1));
          if (e.key === "ArrowRight") setI((v) => Math.min(data.length - 1, (v ?? -1) + 1));
        }}
      >
        <svg width={w} height={H} className="block overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="vc-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c8176f" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#c8176f" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Grille et axe vertical, discrets */}
          {ticks.map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={w - PAD.right} y1={y(v)} y2={y(v)} stroke="currentColor" className="text-plum/10" strokeDasharray={v ? "3 4" : undefined} />
              <text x={PAD.left - 8} y={y(v)} dy="0.32em" textAnchor="end" className="fill-plum/45 text-[11px]">
                {v}
              </text>
            </g>
          ))}
          {data.map((d, k) =>
            (k % step === 0 && data.length - 1 - k >= step * 0.6) || k === data.length - 1 ? (
              <text key={d.date} x={x(k)} y={H - 8} textAnchor={k === 0 ? "start" : k === data.length - 1 ? "end" : "middle"} className="fill-plum/45 text-[11px]">
                {fmtDay(d.date)}
              </text>
            ) : null,
          )}
          <path d={area} fill="url(#vc-area)" />
          <path d={line("pageviews")} fill="none" stroke="#7b3fbf" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="5 4" />
          <path d={line("visitors")} fill="none" stroke="#c8176f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {/* Réticule */}
          {cur && i !== null && (
            <g>
              <line x1={x(i)} x2={x(i)} y1={PAD.top} y2={PAD.top + ih} stroke="currentColor" className="text-plum/30" />
              {SERIES.map((s) => (
                <circle key={s.key} cx={x(i)} cy={y(cur[s.key])} r="5" fill={s.color} stroke="#fff" strokeWidth="2" />
              ))}
            </g>
          )}
        </svg>

        {/* Infobulle */}
        {cur && (
          <div
            className="pointer-events-none absolute top-0 z-10 w-44 -translate-x-1/2 rounded-2xl bg-plum px-4 py-3 text-sm text-blush shadow-xl"
            style={{ left: tipLeft }}
            aria-live="polite"
          >
            <p className="mb-1.5 text-xs font-semibold capitalize text-blush/60">{fmtDay(cur.date, true)}</p>
            {SERIES.map((s) => (
              <p key={s.key} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                  {s.label}
                </span>
                <span className="font-bold text-white">{cur[s.key]}</span>
              </p>
            ))}
          </div>
        )}
      </div>

      {/* Vue tableau (accessibilité, lecture exacte) */}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-plum/55 hover:text-rose-deep">Voir les données jour par jour</summary>
        <div className="mt-2 max-h-64 overflow-auto rounded-xl ring-1 ring-plum/10">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-blush text-xs uppercase tracking-wider text-plum/55">
              <tr>
                <th className="px-3 py-2">Jour</th>
                <th className="px-3 py-2 text-right">Visiteurs</th>
                <th className="px-3 py-2 text-right">Pages vues</th>
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map((d) => (
                <tr key={d.date} className="border-t border-plum/5">
                  <td className="px-3 py-1.5">{fmtDay(d.date, true)}</td>
                  <td className="px-3 py-1.5 text-right font-semibold">{d.visitors}</td>
                  <td className="px-3 py-1.5 text-right">{d.pageviews}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
