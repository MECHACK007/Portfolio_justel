"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import Image from "next/image";
import Stars from "./Stars";

type Item = { quote: string; name: string; role: string; rating?: number; photo?: string | null; photoPos?: string };

/**
 * Carrousel léger : défilement horizontal natif (scroll-snap) + boutons.
 * Aucun calcul d'animation en JS : le navigateur gère le glissement tactile.
 */
export default function TestimonialsCarousel({ items }: { items: Item[] }) {
  const track = useRef<HTMLUListElement>(null);
  // Bouton grisé quand on ne peut plus aller dans ce sens (début ou fin de la liste)
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 });
  }, []);

  // Recalcul à l'affichage et quand la largeur change (rotation du téléphone, redimensionnement)
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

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
        onScroll={update}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((t, i) => (
          <li key={i} className="w-[85%] shrink-0 snap-start sm:w-[26rem]">
            <figure className="flex h-full flex-col justify-between rounded-3xl bg-blush p-7 shadow-lg shadow-rose-deep/5 ring-1 ring-rose-soft/40">
              {t.rating ? <Stars value={t.rating} className="mb-3 text-xl" /> : null}
              <blockquote className="font-display text-xl leading-relaxed">« {t.quote} »</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                {t.photo ? (
                  <Image src={t.photo} alt={`Portrait de ${t.name}`} width={96} height={96} style={{ objectPosition: t.photoPos ?? "50% 25%" }} className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-rose-soft/60" />
                ) : (
                  <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full bg-petal text-sm font-bold text-rose-deep">
                    {t.name.charAt(0)}
                  </span>
                )}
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
        <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label="Témoignage précédent" className="btn btn-ghost !h-11 !w-11 !p-0 disabled:pointer-events-none disabled:opacity-30 disabled:grayscale">
          ←
        </button>
        <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label="Témoignage suivant" className="btn btn-ghost !h-11 !w-11 !p-0 disabled:pointer-events-none disabled:opacity-30 disabled:grayscale">
          →
        </button>
      </div>
    </div>
  );
}
