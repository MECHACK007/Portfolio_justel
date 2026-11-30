"use client";

import { useEffect, useRef } from "react";
import { markReady } from "@/components/site-state";

// Doit rester synchronisé avec les durées CSS (.preloader dans globals.css) : compteur 1,5 s + rideau 0,8 s
const TOTAL_MS = 2350;
const R = 58;
const CIRC = 2 * Math.PI * R;

/**
 * Écran de chargement : fond aubergine, anneau de progression en dégradé autour du logo,
 * nom + compteur, puis rideau à bord arrondi qui se lève.
 * Toute l'animation est en CSS (démarre au premier affichage, sans attendre l'hydratation React).
 * S'affiche à chaque chargement complet de la page (pas lors des changements de page internes).
 * Mouvement réduit : version fixe (anneau plein), sans animation, retirée après 1,5 s.
 * Le JS sert seulement à retirer l'élément à la fin.
 */
export default function Preloader({ logo, name, subtitle }: { logo: React.ReactNode; name: string; subtitle: string }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    // Départ réel de l'animation (voir preloaderGate) ; à défaut, maintenant
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const start = (window as unknown as { __preStart?: number }).__preStart;
      if (start === undefined) {
        // L'animation n'a pas encore démarré : on réessaie à la frame suivante
        timer = setTimeout(schedule, 50);
        return;
      }
      timer = setTimeout(() => {
        root.style.display = "none";
        markReady();
      }, Math.max(0, TOTAL_MS - (performance.now() - start)));
    };
    schedule();
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      id="preloader"
      ref={rootRef}
      role="status"
      aria-label="Chargement du site"
      className="preloader fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-plum text-blush"
    >
      {/* Halos de couleur qui respirent */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="blob absolute -left-24 top-[10%] h-[26rem] w-[26rem] rounded-full bg-rose-deep/35 blur-3xl" />
        <div className="blob absolute -right-24 bottom-[5%] h-[24rem] w-[24rem] rounded-full bg-gold/25 blur-3xl [animation-delay:-6s]" />
      </div>

      {/* Anneau de progression + logo */}
      <div className="logo-intro relative grid h-40 w-40 place-items-center sm:h-44 sm:w-44">
        <svg viewBox="0 0 132 132" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
          <defs>
            <linearGradient id="pre-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#c8176f" />
              <stop offset="100%" stopColor="#ee5a96" />
            </linearGradient>
          </defs>
          <circle cx="66" cy="66" r={R} fill="none" stroke="rgba(239,233,236,0.12)" strokeWidth="3" />
          <circle
            className="pre-ring"
            cx="66"
            cy="66"
            r={R}
            fill="none"
            stroke="url(#pre-grad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC}
          />
        </svg>
        <div className="relative grid h-[7.6rem] w-[7.6rem] place-items-center rounded-full bg-white shadow-[0_0_40px_-6px_rgba(238,90,150,0.55)] sm:h-[8.4rem] sm:w-[8.4rem]">{logo}</div>
      </div>

      <p aria-label={name} className="mt-9 flex text-xs font-semibold uppercase tracking-[0.45em] text-blush/90 sm:text-sm">
        {Array.from(name).map((ch, i) => (
          <span key={i} aria-hidden="true" className="pre-letter" style={{ "--i": i } as React.CSSProperties}>
            {ch === " " ? "\u00a0" : ch}
          </span>
        ))}
      </p>
      <p className="pre-fade mt-2 text-xs text-blush/55 [animation-delay:0.9s]">{subtitle}</p>
      <p className="pre-count mt-6 font-display text-2xl font-bold tabular-nums grad-text" aria-hidden="true" />
    </div>
  );
}
