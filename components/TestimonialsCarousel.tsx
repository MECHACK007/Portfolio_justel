"use client";

import { useRef } from "react";

import Stars from "./Stars";

type Item = { quote: string; name: string; role: string; rating?: number };

/**
 * Carrousel léger : défilement horizontal natif (scroll-snap) + boutons.
 * Aucun calcul d'animation en JS : le navigateur gère le glissement tactile.
 */
export default function TestimonialsCarousel({ items }: { items: Item[] }) {
  const track = useRef<HTMLUListElement>(null);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div role="region" aria-roledescription="carrousel" aria-label="Témoignages">
      <ul
        ref={track}
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((t, i) => (
          <li key={i} className="w-[85%] shrink-0 snap-start sm:w-[26rem]">
            <figure className="flex h-full flex-col justify-between rounded-3xl bg-blush p-7 shadow-lg shadow-rose-deep/5 ring-1 ring-rose-soft/40">
              {t.rating ? <Stars value={t.rating} className="mb-3 text-xl" /> : null}
              <blockquote className="font-display text-xl leading-relaxed">« {t.quote} »</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full bg-petal text-sm font-bold text-rose-deep">
                  {t.name.charAt(0)}
                </span>
                <span className="text-sm">
                  <span className="block font-semibold">{t.name}</span>
                  <span className="text-plum/70">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={() => go(-1)} aria-label="Témoignage précédent" className="btn btn-ghost !h-11 !w-11 !p-0">
          ←
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Témoignage suivant" className="btn btn-ghost !h-11 !w-11 !p-0">
          →
        </button>
      </div>
    </div>
  );
}
