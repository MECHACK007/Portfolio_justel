"use client";

import { useRef, useState } from "react";
import Image from "next/image";

/** Teintes aubergine : chaque carte est un peu plus claire que la précédente (comme les programmes WomanCode). */
const tones = ["#1c0f24", "#26112f", "#301339", "#3a1544", "#44174f"];

/**
 * Carte d'un album : grande photo + mosaïque, ouverte dans une visionneuse (<dialog> natif : Échap, focus géré).
 * Empilement par position: sticky (CSS pur) sur grand écran, géré par la liste parente.
 */
export default function AlbumCard({ index, total, title, text, photos }: { index: number; total: number; title: string; text?: string; photos: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [cur, setCur] = useState(0);

  const open = (i: number) => {
    setCur(i);
    dialog.current?.showModal();
  };
  const step = (d: number) => setCur((c) => (c + d + photos.length) % photos.length);
  const shown = photos.slice(0, 5);
  const extra = photos.length - shown.length;
  const alt = (i: number) => `${title} — photo ${i + 1} sur ${photos.length}`;

  return (
    <article className="rounded-[2rem] p-5 text-blush shadow-2xl shadow-plum/30 sm:p-8 lg:mb-10" style={{ background: tones[index % tones.length] }}>
      <header className="flex items-baseline gap-4">
        <span className="text-sm font-bold tabular-nums text-blush/60">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        <h3 className="font-display text-2xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">{title}</h3>
      </header>

      {/* Mosaïque : 1 grande photo + 4 petites */}
      <ul className="mt-5 grid auto-rows-[8rem] grid-cols-2 gap-2 sm:mt-6 sm:auto-rows-[10rem] sm:gap-3 lg:auto-rows-[9.5rem] lg:grid-cols-4">
        {shown.map((src, i) => {
          const big = i === 0 && shown.length > 1;
          const last = i === shown.length - 1 && extra > 0;
          return (
            <li key={src} className={big ? "col-span-2 row-span-2" : shown.length === 1 ? "col-span-2 row-span-2 lg:col-span-4" : i >= 3 ? "hidden sm:list-item" : ""}>
              <button
                type="button"
                onClick={() => open(i)}
                aria-label={`Agrandir : ${alt(i)}`}
                className="group relative block h-full w-full overflow-hidden rounded-2xl bg-plum outline-none ring-gold/70 focus-visible:ring-4"
              >
                <Image
                  src={src}
                  alt={alt(i)}
                  fill
                  sizes={big ? "(min-width: 1024px) 560px, 92vw" : "(min-width: 1024px) 270px, 46vw"}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                {last && (
                  <span className="absolute inset-0 grid place-items-center bg-plum/70 font-display text-3xl font-extrabold text-white backdrop-blur-[2px]">+{extra}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex flex-col gap-4 border-t border-blush/15 pt-5 sm:mt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-base leading-relaxed text-blush/80">{text}</p>
        <button type="button" onClick={() => open(0)} className="btn shrink-0 bg-blush text-plum hover:bg-petal">
          Voir les {photos.length} photo{photos.length > 1 ? "s" : ""} <span aria-hidden="true">→</span>
        </button>
      </div>

      <dialog
        ref={dialog}
        aria-label={`Album : ${title}`}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-auto max-h-[94vh] max-w-[94vw] overflow-visible rounded-2xl bg-transparent p-0 backdrop:bg-plum/90"
      >
        <div className="relative">
          {/* Visionneuse : une seule image chargée à la fois (déjà compressée en WebP) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[cur]} alt={alt(cur)} className="max-h-[80vh] w-auto max-w-[94vw] rounded-2xl object-contain" />
          <p className="mt-3 text-center text-sm text-blush">
            {title} · {cur + 1} / {photos.length}
          </p>
          {photos.length > 1 && (
            <>
              <button type="button" onClick={() => step(-1)} aria-label="Photo précédente" className="absolute left-2 top-[40%] grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-blush/90 text-xl text-plum shadow-lg hover:bg-white">
                ‹
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Photo suivante" className="absolute right-2 top-[40%] grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-blush/90 text-xl text-plum shadow-lg hover:bg-white">
                ›
              </button>
            </>
          )}
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Fermer" className="absolute -right-3 -top-3 grid h-10 w-10 place-items-center rounded-full bg-blush text-plum shadow-lg">
            ✕
          </button>
        </div>
      </dialog>
    </article>
  );
}
