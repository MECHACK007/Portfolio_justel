import ScrollReveal from "./ScrollReveal";

/** Enveloppe de section : conteneur, ancre, en-tête éditorial (eyebrow + titre). */
export default function Section({
  id,
  eyebrow,
  title,
  intro,
  className = "",
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-20 py-20 sm:py-28 ${className}`}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ScrollReveal className="mb-12 max-w-3xl sm:mb-16">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-rose-deep sm:text-sm">{eyebrow}</p>
          <h2 id={`${id}-title`} className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            {title}
          </h2>
          {intro && <p className="mt-5 text-lg leading-relaxed text-plum/75">{intro}</p>}
        </ScrollReveal>
        {children}
      </div>
    </section>
  );
}
