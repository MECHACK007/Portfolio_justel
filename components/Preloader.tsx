"use client";

import { useEffect, useRef } from "react";
import { SEEN_KEY, markReady } from "@/lib/site-state";

const COUNT_MS = 1200; // compteur 0 → 100 %
const CURTAIN_MS = 600; // sortie en rideau (total ≈ 1,8 s, jamais plus de 2 s)

/**
 * Preloader : monogramme + compteur + barre fine, puis rideau qui monte.
 * Une seule fois par session. Tout est piloté via refs (pas de re-rendu par frame)
 * et seuls transform/opacity sont animés.
 */
export default function Preloader({ logo }: { logo: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}

    const hide = () => {
      root.style.display = "none";
    };

    // Déjà vu ou mouvement réduit : on passe directement
    if (seen || reduced) {
      hide();
      markReady();
      return;
    }

    let raf = 0;
    let timer: ReturnType<typeof setTimeout>;
    const start = performance.now();

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / COUNT_MS);
      const eased = 1 - Math.pow(1 - p, 2); // easeOutQuad
      counterRef.current!.textContent = `${Math.round(eased * 100)}`;
      barRef.current!.style.transform = `scaleX(${eased})`;
      if (p < 1) {
        raf = requestAnimationFrame(tick);
        return;
      }
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      // Rideau vers le haut ; le hero démarre au même moment
      root.style.transform = "translateY(-100%)";
      markReady();
      timer = setTimeout(hide, CURTAIN_MS + 50);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div
      id="preloader"
      ref={rootRef}
      role="status"
      aria-label="Chargement du site"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-petal text-plum"
      style={{
        transition: `transform ${CURTAIN_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`,
        willChange: "transform",
      }}
    >
      {/* Logo (composant serveur passé en prop) : fondu + léger zoom */}
      <div className="logo-intro">{logo}</div>
      <div className="mt-8 h-px w-40 overflow-hidden bg-plum/15 sm:w-56">
        <div ref={barRef} className="h-full origin-left bg-rose-deep" style={{ transform: "scaleX(0)" }} />
      </div>
      <p className="mt-4 text-sm tabular-nums tracking-widest" aria-hidden="true">
        <span ref={counterRef}>0</span> %
      </p>
    </div>
  );
}
