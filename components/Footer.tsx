import { links, profile } from "@/shared/profile";
import Image from "next/image";
import { findCv } from "@/server/services/cv";
import { findCreditLogo } from "@/server/services/logo";
import Logo from "./Logo";

/** Pied de page : logo, liens, réseaux, citation. */
export default function Footer() {
  const cv = findCv();
  const creditLogo = findCreditLogo();
  const { credit } = profile;
  const socials = [
    { label: "WhatsApp", href: links.whatsapp },
    { label: "LinkedIn", href: links.linkedin },
    { label: "Facebook", href: links.facebook },
  ];
  return (
    <footer className="bg-plum pb-28 pt-16 text-blush">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1fr_1.6fr_0.7fr]">
          <div>
            <span className="inline-block rounded-3xl bg-white p-4 shadow-lg shadow-black/20">
              <Logo variant="full" size="xl" />
            </span>
            <p className="mt-6 max-w-md font-script text-3xl font-medium leading-snug text-blush/90">«&nbsp;{profile.quote}&nbsp;»</p>
          </div>
          <nav aria-label="Pied de page">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-gold">Navigation</p>
            <ul className="columns-1 gap-8 space-y-2 sm:columns-2 [&>li]:break-inside-avoid">
              {[...profile.nav.map((l) => ({ ...l, href: "/" + l.href })), { label: "Conférences & formations", href: "/conferences-formations" }, { label: "Galerie photos & vidéos", href: "/galerie" }, { label: "Avis des visiteurs", href: "/avis" }, { label: "Laisser un avis", href: "/laisser-un-avis" }, ...(cv ? [{ label: "Demander mon CV", href: cv }] : [])].map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="hover:text-gold">{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-gold">Réseaux</p>
            <ul className="space-y-2">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-gold">{s.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-blush/15 pt-6 text-sm text-blush/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <a href="/admin/login" rel="nofollow" aria-label="Connexion administrateur" className="cursor-default hover:text-blush/60">©</a> {new Date().getFullYear()} {profile.name} · {profile.location}
          </p>
          {/* Crédit : le logo s'affiche automatiquement si /public/mb-rosca.svg|png existe */}
          <p className="flex items-center gap-2 sm:justify-end">
            {credit.label}
            {creditLogo && (
              <span className="rounded-md bg-blush/95 px-2 py-1">
                <Image src={creditLogo.publicPath} alt="" width={96} height={24} style={{ height: 20, width: "auto" }} className="object-contain" />
              </span>
            )}
            {credit.url ? (
              <a href={credit.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-blush hover:text-gold">
                {credit.name}
              </a>
            ) : (
              <span className="font-semibold text-blush">{credit.name}</span>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
