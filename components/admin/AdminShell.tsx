"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "./Icon";

type Item = { href: string; label: string; icon: IconName; badge?: number };

/**
 * Coque de l'espace admin : barre latérale fixe sur grand écran (logo en haut, menus, déconnexion),
 * tiroir ouvert par un bouton « menu » sur mobile. Couleurs du site (prune, beige, magenta), angles droits.
 */
export default function AdminShell({
  logo,
  logoLarge,
  email,
  csrf,
  badges,
  logoutAction,
  children,
}: {
  /** Petit logo (barre mobile) */
  logo: React.ReactNode;
  /** Grand logo (haut de la barre latérale) */
  logoLarge: React.ReactNode;
  email: string;
  csrf: string;
  /** Pastilles de notification du menu : nombre d'éléments à traiter, par lien. */
  badges: Record<string, number>;
  logoutAction: (fd: FormData) => Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const pending = Object.values(badges).reduce((a, b) => a + b, 0);
  const [open, setOpen] = useState(false);

  // Échap ferme le tiroir (la navigation le ferme via onClick sur les liens)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const groups: { title: string; items: Item[] }[] = [
    { title: "Aperçu", items: [{ href: "/admin", label: "Tableau de bord", icon: "home" }] },
    {
      title: "Contenu du site",
      items: [
        { href: "/admin/galerie", label: "Galerie", icon: "image" },
        { href: "/admin/conferences", label: "Conférences", icon: "mic" },
        { href: "/admin/temoignages", label: "Témoignages", icon: "quote", badge: badges["/admin/temoignages"] },
        { href: "/admin/rubriques", label: "Rubriques du site", icon: "layers" },
      ],
    },
    { title: "Demandes", items: [{ href: "/admin/cv", label: "Demandes de CV", icon: "file", badge: badges["/admin/cv"] }] },
    { title: "Compte", items: [{ href: "/admin/reglages", label: "Réglages", icon: "gear" }] },
  ];
  const active = (href: string) => (href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(href + "/"));
  const row = "group relative flex items-center gap-3 px-5 py-3 text-[0.95rem] font-semibold transition-colors";

  return (
    <div className="min-h-svh lg:pl-72">
      {/* Barre du haut (mobile) */}
      <div className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between bg-white px-4 text-plum shadow-sm lg:hidden">
        <Link href="/admin" aria-label="Tableau de bord">
          {logo}
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir le menu"
          aria-expanded={open}
          aria-controls="admin-sidebar"
          className="relative grid h-11 w-11 place-items-center hover:bg-petal"
        >
          <Icon name="menu" className="h-6 w-6" />
          {pending > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-rose-deep ring-2 ring-white" aria-hidden="true" />}
        </button>
      </div>

      {/* Fond du tiroir (mobile) */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-plum/60 backdrop-blur-sm transition-opacity lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />

      <aside
        id="admin-sidebar"
        aria-label="Menu d'administration"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-plum text-blush transition-[transform,visibility] duration-300 ${
          open ? "translate-x-0 max-lg:shadow-2xl" : "max-lg:invisible max-lg:-translate-x-full"
        }`}
      >
        <div className="relative flex items-center justify-center bg-white px-5 py-6">
          <Link href="/admin" onClick={() => setOpen(false)} className="block" aria-label="Tableau de bord">
            {logoLarge}
          </Link>
          <button type="button" onClick={() => setOpen(false)} aria-label="Fermer le menu" className="absolute right-2 top-2 grid h-10 w-10 place-items-center text-plum hover:bg-petal lg:hidden">
            <Icon name="close" />
          </button>
        </div>

        {/* Halo décoratif, comme sur le site */}
        <div aria-hidden="true" className="pointer-events-none absolute -left-16 bottom-24 h-56 w-56 rounded-full bg-rose-deep/20 blur-3xl" />

        <p className="relative px-5 pb-3 pt-6 text-xs font-bold uppercase tracking-[0.22em] text-gold">Espace admin</p>

        <nav aria-label="Administration" className="relative flex-1 space-y-5 overflow-y-auto pb-4">
          {groups.map((g) => (
            <div key={g.title}>
              <p className="px-5 pb-1.5 text-[0.68rem] font-semibold uppercase tracking-widest text-blush/40">{g.title}</p>
              <ul>
                {g.items.map((it) => {
                  const on = active(it.href);
                  return (
                    <li key={it.href}>
                      <Link
                        href={it.href}
                        aria-current={on ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className={`${row} ${on ? "bg-rose-deep text-white" : "text-blush/75 hover:bg-blush/10 hover:text-white"}`}
                      >
                        {/* Filet d'accent à gauche de l'élément actif */}
                        <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${on ? "bg-gold" : "bg-transparent group-hover:bg-blush/30"}`} />
                        <Icon name={it.icon} />
                        <span className="flex-1">{it.label}</span>
                        {it.badge ? (
                          <span className="grid min-w-6 place-items-center bg-gold px-1.5 py-0.5 text-xs font-bold text-plum" aria-label={`${it.badge} à traiter`}>
                            {it.badge}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="relative pb-2">
          <a href="/" target="_blank" rel="noopener noreferrer" className={`${row} text-blush/75 hover:bg-blush/10 hover:text-white`}>
            <Icon name="external" /> Voir le site
          </a>
          <form action={logoutAction}>
            <input type="hidden" name="csrf" value={csrf} />
            <button type="submit" className={`${row} w-full text-left text-blush/75 hover:bg-blush/10 hover:text-white`}>
              <Icon name="logout" /> Déconnexion
            </button>
          </form>
          <div className="mt-1 flex items-center gap-3 bg-black/15 px-5 py-3">
            <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center bg-gradient-to-br from-rose-deep to-gold font-display font-extrabold text-white">
              {email[0]?.toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block text-xs text-blush/50">Connectée en tant que</span>
              <span className="block truncate text-sm font-semibold text-blush" title={email}>
                {email}
              </span>
            </span>
          </div>
        </div>
      </aside>

      <div className="mx-auto max-w-6xl px-4 pb-20 pt-24 sm:px-8 lg:pt-10">{children}</div>
    </div>
  );
}
