import Link from "next/link";
import ScrollReveal from "./ScrollReveal";

/** En-tête des sous-pages : retour, titre éditorial, texte et liens d'ancrage. */
export default function PageHeader({
  eyebrow,
  title,
  intro,
  back,
  tabs,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  back: string;
  tabs?: { label: string; href: string }[];
}) {
  return (
    <header className="relative overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-40">
      <div aria-hidden="true" className="blob pointer-events-none absolute -right-20 top-16 h-72 w-72 rounded-full bg-rose-soft/50 blur-3xl" />
      <div aria-hidden="true" className="blob pointer-events-none absolute -left-24 bottom-6 h-56 w-56 rounded-full bg-petal blur-3xl [animation-delay:-7s]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <ScrollReveal>
          <Link href="/" className="text-sm font-semibold text-rose-deep hover:underline">
            {back}
          </Link>
          <p className="mb-4 mt-8 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-rose-deep sm:text-sm">
            <span aria-hidden="true" className="h-px w-10 bg-gold" />
            {eyebrow}
          </p>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">{title}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-plum/75">{intro}</p>
          {tabs && (
            <nav aria-label="Sections de la page" className="mt-8 flex flex-wrap gap-3">
              {tabs.map((t) => (
                <a key={t.href} href={t.href} className="btn btn-ghost !px-6 !py-2.5">
                  {t.label} <span aria-hidden="true">↓</span>
                </a>
              ))}
            </nav>
          )}
        </ScrollReveal>
      </div>
    </header>
  );
}
