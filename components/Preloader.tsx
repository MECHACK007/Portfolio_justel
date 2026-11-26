"use client";

import { useEffect, useRef } from "react";
import { SEEN_KEY, markReady } from "@/lib/site-state";

// Doit rester synchronisé avec les durées CSS (.preloader dans globals.css)
const TOTAL_MS = 1300;

/**
 * Preloader : logo + compteur + barre fine, puis rideau qui monte.
 * Toute l'animation est en CSS (démarre au premier affichage, sans attendre
 * l'hydratation React) : compteur 0→100 %, barre, rideau.
 * Le JS sert seulement à mémoriser « déjà vu » (sessionStorage) et à retirer l'élément.
 */
export default function Preloader({ logo }: { logo: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}

    if (seen || reduced) {
      root.style.display = "none";
      markReady();
      return;
    }

    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    // performance.now() = temps écoulé depuis le début de la navigation
    const timer = setTimeout(() => {
      root.style.display = "none";
      markReady();
    }, Math.max(0, TOTAL_MS - performance.now()));
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      id="preloader"
      ref={rootRef}
      role="status"
      aria-label="Chargement du site"
      className="preloader fixed inset-0 z-[100] flex flex-col items-center justify-center bg-petal text-plum"
    >
      <div className="logo-intro">{logo}</div>
      <div className="mt-8 h-px w-40 overflow-hidden bg-plum/15 sm:w-56">
        <div className="pre-bar h-full origin-left bg-rose-deep" />
      </div>
      <p className="pre-count mt-4 text-sm tabular-nums tracking-widest" aria-hidden="true" />
    </div>
  );
}
