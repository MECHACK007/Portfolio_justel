"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";

type Photo = { src: string; alt: string; pos?: string };
type Chapter = { title: string; kicker: string; text: string; photos: Photo[] };
type Yali = { eyebrow: string; title: string; intro: string; quote: string; cta: string; chapters: Chapter[] };

/** « Réduire les animations » demandé par le système (vrai côté serveur : pas de défilement avant hydratation). */
const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (cb: () => void) => {
  const m = window.matchMedia(REDUCE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** Cases de la mosaïque (grille 4 × 3) : grande, haute, puis deux larges. */
const tiles = ["col-span-3 row-span-2", "col-span-1 row-span-2", "col-span-2", "col-span-2"];

/**
 * Parcours YALI : 4 chapitres en onglets qui défilent seuls (barre de progression, pause au survol,
 * arrêt dès que le visiteur choisit un chapitre, désactivé si « réduire les animations »),
 * mosaïque animée et visionneuse plein écran (<dialog> natif : Échap, flèches).
 */
export default function YaliJourney({ data }: { data: Yali }) {
  const { chapters } = data;
  const [active, setActive] = useState(0);
  const [manual, setManual] = useState(false);
  const reduced = useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => true);
  const auto = !manual && !reduced;
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [cur, setCur] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Toutes les photos à plat (visionneuse) + position de départ de chaque chapitre
  const all = chapters.flatMap((c) => c.photos.map((p) => ({ ...p, chapter: c.title })));
  const offset = chapters.map((_, i) => chapters.slice(0, i).reduce((n, c) => n + c.photos.length, 0));

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  const choose = (i: number, focus = false) => {
    setManual(true); // le visiteur a pris la main : plus de défilement automatique
    setActive(i);
    if (focus) tabs.current[i]?.focus();
  };
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (e.key === "Home") return e.preventDefault(), choose(0, true);
    if (e.key === "End") return e.preventDefault(), choose(chapters.length - 1, true);
    if (!d) return;
    e.preventDefault();
    choose((i + d + chapters.length) % chapters.length, true);
  };

  const open = (i: number) => {
    setManual(true);
    setCur(i);
    dialog.current?.showModal();
  };
  const step = (d: number) => setCur((c) => (c + d + all.length) % all.length);

  const ch = chapters[active];
  const running = auto && inView && !paused;

  return (
    <div
      ref={root}
      className="relative mt-20 overflow-hidden rounded-[2.5rem] bg-plum px-5 py-10 text-blush shadow-2xl shadow-plum/30 sm:mt-24 sm:px-10 sm:py-14 lg:px-14 lg:py-16"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
    >
      {/* Décor : sigle géant en filigrane, halo et trame de points */}
      <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-10 select-none font-display text-[clamp(8rem,26vw,22rem)] font-extrabold leading-none text-white/[0.04]">
        YALI
      </span>
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-rose-deep/25 blur-3xl" />
      <div aria-hidden="true" className="dots pointer-events-none absolute right-8 bottom-8 h-28 w-40 text-gold/30" />

      {/* En-tête */}
      <header className="relative max-w-3xl">
        <p className="font-script text-3xl font-bold leading-none text-gold sm:text-4xl">{data.eyebrow}</p>
        <h3 id="yali-title" className="mt-3 font-display text-3xl font-extrabold uppercase leading-[1.05] text-white sm:text-5xl">
          {data.title}
        </h3>
        <p className="mt-5 text-lg leading-relaxed text-blush/80">{data.intro}</p>
        <blockquote className="mt-6 flex gap-4 border-l-2 border-gold pl-5">
          <p className="font-display text-lg font-semibold italic leading-snug text-white sm:text-xl">« {data.quote} »</p>
        </blockquote>
      </header>

      <div className="relative mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        {/* Chapitres (onglets) */}
        <div>
          <div role="tablist" aria-label={`Chapitres du parcours ${data.eyebrow.replace(/^Mon parcours /, "")}`} aria-orientation="vertical" className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-3">
            {chapters.map((c, i) => {
              const on = i === active;
              return (
                <button
                  key={c.title}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  id={`yali-tab-${i}`}
                  aria-selected={on}
                  aria-controls="yali-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => choose(i)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`group relative overflow-hidden rounded-2xl px-3 py-3 text-left transition-colors duration-300 sm:px-5 sm:py-4 ${on ? "bg-white/[0.08]" : "hover:bg-white/[0.04]"}`}
                >
                  <span className="flex items-baseline gap-2 sm:gap-3">
                    <span className={`font-display text-sm font-extrabold tabular-nums transition-colors ${on ? "text-gold" : "text-blush/40"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className={`block text-[0.65rem] font-bold uppercase tracking-[0.2em] transition-colors ${on ? "text-gold" : "text-blush/45"}`}>{c.kicker}</span>
                      <span className={`mt-0.5 block font-display text-[0.95rem] font-extrabold leading-tight transition-colors sm:text-xl ${on ? "text-white" : "text-blush/70 group-hover:text-blush"}`}>{c.title}</span>
                    </span>
                  </span>
                  {/* Barre de progression (défilement automatique) ou filet du chapitre actif */}
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10">
                    {on && (
                      <span
                        key={`${active}-${auto}`}
                        className={`block h-full origin-left bg-gold ${auto ? "yali-progress" : ""}`}
                        style={auto ? { animationPlayState: running ? "running" : "paused" } : undefined}
                        onAnimationEnd={() => setActive((a) => (a + 1) % chapters.length)}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div key={active} className="yali-in mt-6 lg:mt-8" style={{ animationDelay: "60ms" }}>
            <p className="text-base leading-relaxed text-blush/80 sm:text-lg">{ch.text}</p>
          </div>

          <div className="mt-6 hidden items-center gap-4 lg:mt-8 lg:flex">
            <button type="button" onClick={() => open(0)} className="btn shrink-0 bg-blush text-plum hover:bg-white">
              {data.cta} ({all.length}) <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        {/* Mosaïque du chapitre actif */}
        <div id="yali-panel" role="tabpanel" aria-labelledby={`yali-tab-${active}`}>
          <ul key={active} className="grid h-[22rem] grid-cols-4 grid-rows-3 gap-2 sm:h-[30rem] sm:gap-3 lg:h-[34rem]">
            {ch.photos.slice(0, tiles.length).map((p, i) => (
              <li key={p.src} className={`yali-in ${tiles[i]}`} style={{ animationDelay: `${i * 90}ms` }}>
                <button
                  type="button"
                  onClick={() => open(offset[active] + i)}
                  aria-label={`Agrandir : ${p.alt}`}
                  className="group relative block h-full w-full overflow-hidden rounded-2xl bg-white/5 outline-none ring-gold/70 focus-visible:ring-4"
                >
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    sizes={i === 0 ? "(min-width: 1024px) 520px, 75vw" : "(min-width: 1024px) 260px, 45vw"}
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    style={p.pos ? { objectPosition: p.pos } : undefined}
                  />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum/85 via-plum/0 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
                  <span aria-hidden="true" className="absolute inset-x-3 bottom-3 translate-y-2 text-left text-xs font-medium leading-snug text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 sm:text-sm">
                    {p.alt}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex items-center justify-between gap-4">
            <p className="font-display text-sm font-extrabold tabular-nums tracking-widest text-blush/60" aria-live="polite">
              <span className="text-white">{String(active + 1).padStart(2, "0")}</span> / {String(chapters.length).padStart(2, "0")} · {ch.title}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => choose((active - 1 + chapters.length) % chapters.length)} aria-label="Chapitre précédent" className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-lg transition-colors hover:border-gold hover:text-gold">
                ←
              </button>
              <button type="button" onClick={() => choose((active + 1) % chapters.length)} aria-label="Chapitre suivant" className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-lg transition-colors hover:border-gold hover:text-gold">
                →
              </button>
            </div>
          </div>

          <button type="button" onClick={() => open(0)} className="btn mt-6 w-full whitespace-nowrap bg-blush text-plum hover:bg-white lg:hidden">
            {data.cta} <span className="hidden min-[380px]:inline">({all.length})</span> <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <dialog
        ref={dialog}
        aria-label={`${data.eyebrow} : photos`}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-auto max-h-[94vh] max-w-[94vw] overflow-visible rounded-2xl bg-transparent p-0 backdrop:bg-plum/90"
      >
        <div className="relative">
          {/* Une seule image chargée à la fois */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={all[cur].src} alt={all[cur].alt} className="max-h-[80vh] w-auto max-w-[94vw] rounded-2xl object-contain" />
          <p className="mt-3 text-center text-sm text-blush">
            <span className="font-bold text-gold">{all[cur].chapter}</span> · {all[cur].alt} · {cur + 1} / {all.length}
          </p>
          <button type="button" onClick={() => step(-1)} aria-label="Photo précédente" className="absolute left-2 top-[40%] grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-blush/90 text-xl text-plum shadow-lg hover:bg-white">
            ‹
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Photo suivante" className="absolute right-2 top-[40%] grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-blush/90 text-xl text-plum shadow-lg hover:bg-white">
            ›
          </button>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Fermer" className="absolute -right-3 -top-3 grid h-10 w-10 place-items-center rounded-full bg-blush text-plum shadow-lg">
            ✕
          </button>
        </div>
      </dialog>
    </div>
  );
}
