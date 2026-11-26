"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { profile } from "@/lib/profile";
import ContactTrigger from "./ContactTrigger";

/** Barre de navigation : transparente en haut, floue + rose translucide après scroll. */
export default function Navbar({ logo }: { logo: React.ReactNode }) {
  // Sur les sous-pages, les ancres pointent vers l'accueil (/#section)
  const base = usePathname() === "/" ? "" : "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Échap ferme le menu mobile
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      {/* Fond : on anime uniquement son opacité */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 border-b border-rose-soft/30 bg-blush/90 backdrop-blur-md transition-opacity duration-300 ${
          scrolled || open ? "opacity-100" : "opacity-0"
        }`}
      />
      <nav
        aria-label="Navigation principale"
        className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8"
      >
        <a href={base + "#top"} aria-label={`${profile.name}, accueil`}>
          {logo}
        </a>

        <ul className="hidden items-center gap-8 md:flex">
          {profile.nav.map((l) => (
            <li key={l.href}>
              <a href={base + l.href} className="text-sm font-medium transition-colors hover:text-rose-deep">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <ContactTrigger className="btn btn-primary !px-5 !py-2.5 !text-sm">
            {profile.ui.navCta}
          </ContactTrigger>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3.5 w-5" aria-hidden="true">
              <span className={`absolute left-0 h-0.5 w-5 bg-plum transition-transform ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-1.5 h-0.5 w-5 bg-plum transition-opacity ${open ? "opacity-0" : "opacity-100"}`} />
              <span className={`absolute left-0 h-0.5 w-5 bg-plum transition-transform ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </nav>

      {open && (
        <ul id="mobile-nav" className="relative border-t border-rose-soft/30 px-5 pb-5 pt-2 md:hidden">
          {profile.nav.map((l) => (
            <li key={l.href}>
              <a href={base + l.href} onClick={() => setOpen(false)} className="block py-3 text-lg font-medium">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
