import Link from "next/link";
import ScrollReveal from "./ScrollReveal";

/** En-tête des sous-pages : retour, titre éditorial, texte et liens d'ancrage. */
export default function PageHeader({
  eyebrow,
  title,
  intro,
  back,
  backHref = "/",
  tabs,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  back: string;
  backHref?: string;
  tabs?: { label: string; href: string }[];
}) {
  return (
    <header className="relative overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-40">
      <div aria-hidden="true" className="dots pointer-events-none absolute right-[6%] top-28 h-32 w-44 text-plum/40" />
      <div aria-hidden="true" className="dots pointer-events-none absolute bottom-6 left-[3%] h-24 w-36 text-rose-deep/40" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <ScrollReveal>
          <Link href={backHref} className="text-sm font-semibold text-rose-deep hover:underline">
            {back}
          </Link>
          <p className="mb-2 mt-8 font-script text-3xl font-bold leading-none text-rose-deep sm:text-4xl">{eyebrow}</p>
          <h1 className="max-w-4xl font-display text-4xl font-extrabold uppercase leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">{title}</h1>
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
