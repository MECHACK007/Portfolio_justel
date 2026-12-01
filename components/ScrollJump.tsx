"use client";

import { useEffect, useState } from "react";

/**
 * Deux boutons flottants (en bas à gauche, pour ne pas gêner le bouton de contact à droite) :
 * « tout en haut » et « tout en bas » de la page. Chacun disparaît quand on y est déjà.
 */
export default function ScrollJump() {
  const [pos, setPos] = useState({ top: true, bottom: false });

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPos({ top: y < 200, bottom: y >= max - 200 });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const go = (to: "top" | "bottom") => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = to === "top" ? 0 : document.documentElement.scrollHeight;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  const base =
    "grid h-11 w-11 place-items-center rounded-full bg-plum/90 text-blush shadow-lg shadow-plum/30 ring-1 ring-blush/20 backdrop-blur transition-all duration-300 hover:bg-rose-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

  return (
    <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-4 z-40 flex flex-col gap-2 sm:bottom-8 sm:left-8">
      <button
        type="button"
        onClick={() => go("top")}
        aria-label="Aller tout en haut de la page"
        aria-hidden={pos.top}
        tabIndex={pos.top ? -1 : 0}
        className={`${base} ${pos.top ? "pointer-events-none translate-y-2 opacity-0" : "opacity-100"}`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => go("bottom")}
        aria-label="Aller tout en bas de la page"
        aria-hidden={pos.bottom}
        tabIndex={pos.bottom ? -1 : 0}
        className={`${base} ${pos.bottom ? "pointer-events-none -translate-y-2 opacity-0" : "opacity-100"}`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </button>
    </div>
  );
}
