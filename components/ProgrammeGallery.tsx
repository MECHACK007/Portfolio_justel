"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/**
 * Bouton « galerie » d'un programme + fenêtre plein écran (<dialog> natif : Échap, focus géré) :
 * grille de vignettes → visionneuse (flèches du clavier, retour à la grille).
 * Images montrées : l'affiche (si elle existe), puis les photos du programme, à défaut sa photo de couverture.
 * Le contenu de la fenêtre n'est monté qu'à l'ouverture : aucune photo n'est chargée tant qu'on ne clique pas.
 */
export default function ProgrammeGallery({
  name,
  cover,
  poster,
  photos,
  accent,
  bg,
}: {
  name: string;
  cover: string;
  poster?: string;
  photos: string[];
  /** Couleur d'accent et fond du programme (reprises dans la fenêtre). */
  accent: string;
  bg: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<"grid" | "viewer">("grid");
  const [cur, setCur] = useState(0);
  const touchX = useRef<number | null>(null); // départ d'un balayage (téléphone)

  const all = [...(poster ? [poster] : []), ...(photos.length > 0 ? photos : [cover])];
  const grid = all.length > 1; // grille de vignettes ; une seule image : visionneuse directe
  const alt = (i: number) =>
    poster && i === 0 ? `Affiche : ${name}` : photos.length > 0 ? `${name} — photo ${i + 1 - (poster ? 1 : 0)} sur ${photos.length}` : `Programme ${name}`;
  const label = photos.length > 1 ? `Galerie · ${all.length} photos` : poster && photos.length === 0 ? "Voir l'affiche" : "Voir la photo";

  const open = () => {
    setView(grid ? "grid" : "viewer");
    setCur(0);
    setIsOpen(true);
    dialog.current?.showModal();
  };
  const step = (d: number) => setCur((c) => (c + d + all.length) % all.length);

  // Flèches du clavier dans la visionneuse (écoutées sur la fenêtre : le focus peut avoir quitté la grille)
  useEffect(() => {
    if (!isOpen || view !== "viewer") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setCur((c) => (c + 1) % all.length);
      if (e.key === "ArrowLeft") setCur((c) => (c - 1 + all.length) % all.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, view, all.length]);

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={`${label} : ${name}`}
        className="group/btn inline-flex w-full items-center justify-center gap-2.5 rounded-full px-5 py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-black/85 shadow-lg outline-none transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-white/60 sm:w-auto sm:text-sm"
        style={{ background: accent }}
      >
        <span aria-hidden="true">▦</span>
        {label}
        <span aria-hidden="true" className="transition-transform duration-300 group-hover/btn:translate-x-1">→</span>
      </button>

      <dialog
        ref={dialog}
        aria-label={`${grid ? "Galerie" : "Photo"} : ${name}`}
        onClose={() => setIsOpen(false)}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        style={{ background: bg, border: `2px solid ${accent}66` }}
        className="m-auto h-[94dvh] max-h-[94dvh] w-[min(96vw,74rem)] overflow-hidden sm:h-auto rounded-3xl p-0 text-blush shadow-2xl backdrop:bg-plum/90 open:flex open:flex-col"
      >
        {isOpen && (
          <>
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6 sm:py-4">
              <div className="min-w-0">
                {view === "viewer" && grid ? (
                  <button type="button" onClick={() => setView("grid")} className="text-xs font-bold uppercase tracking-[0.18em] hover:text-white" style={{ color: accent }}>
                    ← Retour à la galerie
                  </button>
                ) : (
                  <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: accent }}>
                    {grid ? "Galerie" : "Photo"}
                  </p>
                )}
                <h3 className="truncate font-display text-lg font-extrabold text-white sm:text-2xl">{name}</h3>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className={`text-sm font-semibold tabular-nums text-blush/60 ${view === "viewer" ? "" : "hidden sm:block"}`}>
                  {view === "viewer" ? `${cur + 1} / ${all.length}` : `${all.length} photos`}
                </span>
                <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label="Fermer la galerie" className="grid h-10 w-10 place-items-center rounded-full bg-blush text-plum shadow-lg hover:bg-white">
                  ✕
                </button>
              </div>
            </div>

            {view === "grid" ? (
              <ul className="grid min-h-0 flex-1 grid-cols-2 gap-2 overflow-y-auto p-3 sm:grid-cols-3 sm:gap-3 sm:p-5 lg:grid-cols-4">
                {all.map((src, i) => (
                  <li key={src} className="aspect-[3/2]">
                    <button
                      type="button"
                      onClick={() => {
                        setCur(i);
                        setView("viewer");
                      }}
                      aria-label={`Agrandir : ${alt(i)}`}
                      className="group relative block h-full w-full overflow-hidden rounded-xl bg-white/5 outline-none ring-white/70 focus-visible:ring-4"
                    >
                      <Image src={src} alt={alt(i)} fill sizes="(min-width: 1024px) 17rem, (min-width: 640px) 30vw, 46vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-110" />
                      <span aria-hidden="true" className="absolute inset-0 bg-plum/0 transition-colors group-hover:bg-plum/25" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div
                className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center bg-black/30 p-2 sm:p-4"
                onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
                onTouchEnd={(e) => {
                  if (touchX.current === null) return;
                  const dx = e.changedTouches[0].clientX - touchX.current;
                  touchX.current = null;
                  if (Math.abs(dx) > 50 && all.length > 1) step(dx < 0 ? 1 : -1);
                }}
              >
                {/* Une seule image chargée à la fois */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={all[cur]} alt={alt(cur)} className="h-full w-full rounded-xl object-contain sm:h-auto sm:max-h-[76vh] sm:w-auto sm:max-w-full" />
                {all.length > 1 && (
                  <>
                    <button type="button" onClick={() => step(-1)} aria-label="Photo précédente" className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-blush/90 text-xl text-plum shadow-lg hover:bg-white">
                      ‹
                    </button>
                    <button type="button" onClick={() => step(1)} aria-label="Photo suivante" className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-blush/90 text-xl text-plum shadow-lg hover:bg-white">
                      ›
                    </button>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
