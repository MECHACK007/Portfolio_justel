"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { profile } from "@/shared/profile";

/**
 * Barre de navigation : transparente en haut, floue + rose translucide après scroll.
 * Quelques liens rapides + un bouton « Menu » qui ouvre le menu plein écran
 * (les 13 rubriques du portfolio).
 */
export default function Navbar({ logo }: { logo: React.ReactNode }) {
  // Sur les sous-pages, les ancres pointent vers l'accueil (/#section)
  const isHome = usePathname() === "/";
  const base = isHome ? "" : "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const quick = profile.nav.filter((l) => profile.navQuick.includes(l.label));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menu ouvert : Échap ferme, la page derrière ne défile plus, focus sur « Fermer »
  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("menu-open");
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40">
        {/* Fond blanc : toujours visible sur les sous-pages (en-têtes sombres), au défilement sur l'accueil */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 border-b border-plum/10 bg-white/95 shadow-sm backdrop-blur-md transition-opacity duration-300 ${
            scrolled || !isHome ? "opacity-100" : "opacity-0"
          }`}
        />
        <nav aria-label="Navigation principale" className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8">
          <a href={base + "#top"} aria-label={`${profile.name}, accueil`} className="flex items-center gap-3">
            {logo}
            <span aria-hidden="true" className="hidden font-display text-lg font-extrabold uppercase leading-none tracking-tight sm:block">
              Do-Justel
            </span>
          </a>

          <ul className="hidden items-center gap-8 lg:flex">
            {quick.map((l) => (
              <li key={l.href}>
                <a href={base + l.href} className="text-sm font-medium transition-colors hover:text-rose-deep">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen(true)}
              className="group flex items-center gap-2 rounded-full border border-plum/20 bg-blush/70 px-4 py-2.5 text-sm font-semibold transition-colors hover:border-rose-deep hover:text-rose-deep"
            >
              {profile.menu.open}
              <span aria-hidden="true" className="flex flex-col gap-[3px]">
                <span className="block h-0.5 w-4 bg-current" />
                <span className="block h-0.5 w-4 bg-current transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Menu plein écran */}
      <AnimatePresence>
        {open && (
          <m.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label={profile.menu.title}
            data-lenis-prevent
            className="fixed inset-0 z-[70] overflow-y-auto bg-plum text-blush"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-rose-deep/30 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-rose-soft/15 blur-3xl" />

            <div className="relative mx-auto flex min-h-full max-w-7xl flex-col px-5 py-6 sm:px-8 sm:py-8">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-rose-soft">{profile.menu.title}</p>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    toggleRef.current?.focus();
                  }}
                  className="flex items-center gap-2 rounded-full border border-blush/30 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-blush hover:text-plum"
                >
                  {profile.menu.close} <span aria-hidden="true">✕</span>
                </button>
              </div>

              <nav aria-label={profile.menu.title} className="my-auto py-10">
                <ol className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                  {profile.nav.map((l, i) => (
                    <m.li
                      key={l.href}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.05 + i * 0.035, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <a
                        href={base + l.href}
                        onClick={() => setOpen(false)}
                        className="group flex items-baseline gap-4 border-b border-blush/10 py-4 transition-colors hover:border-gold"
                      >
                        <span className="font-display text-sm tabular-nums text-gold">{String(i + 1).padStart(2, "0")}</span>
                        <span className="font-display text-2xl font-semibold leading-tight transition-transform duration-300 group-hover:translate-x-2 group-hover:text-rose-soft sm:text-3xl">
                          {l.label}
                        </span>
                      </a>
                    </m.li>
                  ))}
                </ol>
              </nav>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
