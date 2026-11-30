"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { profile, links } from "@/shared/profile";
import { onContactOpen } from "@/components/site-state";

/* ---------- Icônes (SVG inline, héritent de currentColor) ---------- */
type IconProps = { className?: string };
const svg = (p: IconProps) => ({ viewBox: "0 0 24 24", "aria-hidden": true as const, className: p.className ?? "h-5 w-5", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const });

const ChatIcon = (p: IconProps) => (
  <svg {...svg(p)}>
    <path d="M21 11.5a8.4 8.4 0 0 1-12.2 7.5L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z" />
    <path d="M8.5 10h7M8.5 13.5h4.5" />
  </svg>
);
const CloseIcon = (p: IconProps) => (
  <svg {...svg(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
const WhatsAppIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={p.className ?? "h-5 w-5"} fill="currentColor">
    <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9s-.5-.1-.7.1-.8.9-.9 1.1-.3.2-.6.1a7.8 7.8 0 0 1-2.3-1.4 8.6 8.6 0 0 1-1.6-2c-.2-.3 0-.5.1-.6l.4-.5.3-.4a.7.7 0 0 0 0-.5c-.1-.1-.7-1.7-.9-2.3s-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.3 3.3 0 0 0-1 2.4 5.7 5.7 0 0 0 1.2 3 13 13 0 0 0 5 4.4c.7.3 1.3.5 1.7.6a4 4 0 0 0 1.9.1 3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.3Z" />
    <path fillRule="evenodd" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Z" clipRule="evenodd" />
  </svg>
);
const PhoneIcon = (p: IconProps) => (
  <svg {...svg(p)}>
    <path d="M5 4h3.5l1.7 4.2-2.2 1.4a11 11 0 0 0 5.4 5.4l1.4-2.2L19 14.5V18a2 2 0 0 1-2 2A14 14 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
);
const MailIcon = (p: IconProps) => (
  <svg {...svg(p)}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7.5 8 6 8-6" />
  </svg>
);
const FormIcon = (p: IconProps) => (
  <svg {...svg(p)}>
    <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
    <path d="m13.5 7.5 3 3" />
  </svg>
);
const LinkedInIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={p.className ?? "h-5 w-5"} fill="currentColor">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.54h.05c.53-.95 1.84-1.95 3.78-1.95 4.04 0 4.78 2.6 4.78 6.01V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.32-1.96 2.69V21h-4V9.75Z" />
  </svg>
);

/** Une adresse d'exemple (« exemple.com ») ne doit pas devenir un lien mailto cassé. */
const isRealEmail = (e: string) => /@/.test(e) && !/exemple|example/i.test(e);

/**
 * Bouton flottant (bas droite) + menu animé : WhatsApp, appel, message (formulaire), email, LinkedIn.
 * S'ouvre aussi depuis les autres boutons « Contacter » du site. Échap / clic extérieur / choix d'un lien ferment le menu.
 */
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

  useEffect(() => onContactOpen(() => setOpen(true)), []);

  // Échap + clic/toucher extérieur ; focus sur le premier choix à l'ouverture
  useEffect(() => {
    if (!open) return;
    firstItemRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onOutside = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) close(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onOutside);
    };
  }, [open, close]);

  const { ui } = profile;
  const hello = encodeURIComponent("Bonjour Do-Justel, je vous contacte depuis votre site.");
  const whatsapp = `${links.whatsapp}${links.whatsapp.includes("?") ? "&" : "?"}text=${hello}`;
  const base = "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors";
  const badge = "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-petal text-rose-deep";

  type Row = { key: string; label: string; icon: React.ReactNode; href: string; external?: boolean; internal?: boolean };
  const rows: Row[] = [
    { key: "call", label: ui.menuCall, icon: <PhoneIcon />, href: links.phoneHref },
    { key: "form", label: ui.menuMessage, icon: <FormIcon />, href: "/#contact", internal: true },
    ...(isRealEmail(links.email) ? [{ key: "mail", label: ui.menuEmail, icon: <MailIcon />, href: `mailto:${links.email}` }] : []),
    ...(links.linkedin ? [{ key: "in", label: ui.menuLinkedin, icon: <LinkedInIcon />, href: links.linkedin, external: true }] : []),
  ];

  return (
    <div
      ref={wrapRef}
      className="fixed right-5 z-50 flex flex-col items-end gap-3 bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:right-8 sm:bottom-8"
    >
      <AnimatePresence>
        {open && (
          <m.ul
            id="contact-menu"
            aria-label="Moyens de contact"
            className="flex w-64 flex-col gap-1 rounded-3xl border border-rose-soft/40 bg-blush p-2 shadow-2xl shadow-plum/20"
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
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => close(false)}
                className={`${base} bg-[#25D366] py-4 text-base text-white hover:bg-[#1ebe5b]`}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/25">
                  <WhatsAppIcon className="h-5 w-5" />
                </span>
                {ui.menuWhatsapp}
                <span aria-hidden="true" className="ml-auto text-sm opacity-80">↗</span>
              </a>
            </li>
            {rows.map((r) => (
              <li key={r.key}>
                {r.internal ? (
                  <Link href={r.href} onClick={() => close(false)} className={`${base} hover:bg-petal`}>
                    <span className={badge}>{r.icon}</span>
                    {r.label}
                  </Link>
                ) : (
                  <a
                    href={r.href}
                    {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    onClick={() => close(false)}
                    className={`${base} hover:bg-petal`}
                  >
                    <span className={badge}>{r.icon}</span>
                    {r.label}
                    {r.external && <span aria-hidden="true" className="ml-auto text-sm opacity-50">↗</span>}
                  </a>
                )}
              </li>
            ))}
          </m.ul>
        )}
      </AnimatePresence>

      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="contact-menu"
        aria-label={open ? "Fermer le menu de contact" : "Ouvrir le menu de contact"}
        onClick={() => (open ? close() : setOpen(true))}
        className="pulse-ring btn-primary relative isolate flex h-14 touch-manipulation items-center gap-2.5 rounded-full px-6 text-sm font-semibold text-white shadow-lg shadow-rose-deep/30 transition-transform hover:-translate-y-0.5 active:scale-95"
      >
        {open ? <CloseIcon className="h-5 w-5" /> : <ChatIcon className="h-5 w-5" />}
        {ui.floatingLabel}
      </button>
    </div>
  );
}
