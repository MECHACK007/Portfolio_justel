"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { profile, links } from "@/lib/profile";
import { onContactOpen } from "@/lib/site-state";

/** Bouton flottant (bas droite) + menu animé : WhatsApp, Appeler, Email, LinkedIn. */
export default function FloatingContact() {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstItemRef = useRef<HTMLAnchorElement>(null);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  // Ouverture depuis les autres boutons "Contacter" du site
  useEffect(() => onContactOpen(() => setOpen(true)), []);

  // Échap + clic extérieur ; focus sur WhatsApp à l'ouverture
  useEffect(() => {
    if (!open) return;
    firstItemRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) close(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onClick);
    };
  }, [open, close]);

  const contact = links;
  const { ui } = profile;
  const item = "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors";
  const items = [
    { label: ui.menuCall, href: contact.phoneHref, icon: "☎" },
    { label: ui.menuEmail, href: `mailto:${contact.email}`, icon: "✉" },
    { label: ui.menuLinkedin, href: contact.linkedin, icon: "in", external: true },
  ];

  return (
    <div ref={wrapRef} className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 sm:bottom-8 sm:right-8">
      <AnimatePresence>
        {open && (
          <motion.ul
            id="contact-menu"
            aria-label="Moyens de contact"
            className="flex w-60 flex-col gap-1 rounded-3xl border border-rose-soft/40 bg-blush p-2 shadow-xl shadow-rose-deep/10"
            style={{ transformOrigin: "bottom right" }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* WhatsApp mis en avant */}
            <li>
              <a
                ref={firstItemRef}
                href={contact.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className={`${item} bg-rose-deep py-4 text-base text-white hover:bg-[#bf2b5f]`}
              >
                <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-white/20">💬</span>
                {ui.menuWhatsapp}
              </a>
            </li>
            {items.map((it) => (
              <li key={it.label}>
                <a
                  href={it.href}
                  {...(it.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={`${item} hover:bg-petal`}
                >
                  <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-petal text-xs font-bold">
                    {it.icon}
                  </span>
                  {it.label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="contact-menu"
        onClick={() => (open ? close() : setOpen(true))}
        className="pulse-ring relative isolate flex h-14 items-center gap-2 rounded-full bg-rose-deep px-6 text-sm font-semibold text-white shadow-lg shadow-rose-deep/30 transition-transform hover:-translate-y-0.5"
      >
        <span aria-hidden="true">{open ? "✕" : "💬"}</span>
        {ui.floatingLabel}
      </button>
    </div>
  );
}
