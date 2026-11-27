import SectionHead from "./SectionHead";

/** Enveloppe de section : conteneur, ancre, en-tête « affiche » centré (voir SectionHead). */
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
        <SectionHead id={`${id}-title`} eyebrow={eyebrow} title={title} intro={intro} />
        {children}
      </div>
    </section>
  );
}
