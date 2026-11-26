import { links, profile } from "@/lib/profile";
import Logo from "./Logo";

/** Pied de page : logo, liens, réseaux, citation. */
export default function Footer() {
  const socials = [
    { label: "WhatsApp", href: links.whatsapp },
    { label: "LinkedIn", href: links.linkedin },
    { label: "Facebook", href: links.facebook },
  ];
  return (
    <footer className="bg-plum pb-28 pt-16 text-blush sm:pb-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <Logo tone="light" size="md" />
            <p className="mt-6 max-w-md font-display text-xl italic leading-relaxed text-blush/85">«&nbsp;{profile.quote}&nbsp;»</p>
          </div>
          <nav aria-label="Pied de page">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-rose-soft">Navigation</p>
            <ul className="space-y-2">
              {profile.nav.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="hover:text-rose-soft">{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-rose-soft">Réseaux</p>
            <ul className="space-y-2">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-rose-soft">{s.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-12 border-t border-blush/15 pt-6 text-sm text-blush/60">
          © {new Date().getFullYear()} {profile.name} · {profile.location}
        </p>
      </div>
    </footer>
  );
}
