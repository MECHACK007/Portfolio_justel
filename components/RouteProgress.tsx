"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Fine barre de progression en haut de l'écran pendant les changements de page.
 * Démarre au clic sur un lien interne vers une autre page, se termine quand l'URL change.
 * Manipule le DOM directement (pas d'état React) : aucun re-rendu.
 */
export default function RouteProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const running = useRef(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Terminer la barre quand la page a changé
  useEffect(() => {
    const el = bar.current;
    if (!el || !running.current) return;
    running.current = false;
    el.style.transition = "transform 0.25s ease-out";
    el.style.transform = "scaleX(1)";
    hideTimer.current = setTimeout(() => {
      el.style.transition = "opacity 0.3s ease";
      el.style.opacity = "0";
    }, 280);
  }, [pathname]);

  // Démarrer la barre au clic sur un lien interne
  useEffect(() => {
    const start = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      const el = bar.current;
      if (!el) return;
      clearTimeout(hideTimer.current);
      running.current = true;
      el.style.transition = "none";
      el.style.opacity = "1";
      el.style.transform = "scaleX(0)";
      void el.offsetWidth; // relance la transition
      el.style.transition = "transform 8s cubic-bezier(0.1, 0.7, 0.1, 1)";
      el.style.transform = "scaleX(0.85)";
    };
    document.addEventListener("click", start);
    return () => {
      document.removeEventListener("click", start);
      clearTimeout(hideTimer.current);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[120] h-[3px]">
      <div
        ref={bar}
        data-route-bar
        className="h-full origin-left bg-gradient-to-r from-[#ff2e8b] to-[#ff7a4d] opacity-0 shadow-[0_0_12px_rgba(255,46,139,0.6)]"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
