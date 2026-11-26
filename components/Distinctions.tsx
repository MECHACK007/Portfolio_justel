import data from "@/data/distinctions.json";
import ScrollReveal from "./ScrollReveal";

/** Distinctions : cartes « trophée » sur fond sombre, filet doré qui s'illumine au survol. */
export default function Distinctions() {
  return (
    <section id="distinctions" aria-labelledby="distinctions-title" className="scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-plum to-[#2e1640] px-6 py-14 text-blush shadow-2xl sm:px-12 sm:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-gold/15 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-rose-deep/25 blur-3xl" />

        <ScrollReveal className="relative mb-12 max-w-2xl">
          <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold sm:text-sm">
            <span aria-hidden="true" className="h-px w-10 bg-gold" />
            {data.eyebrow}
          </p>
          <h2 id="distinctions-title" className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            {data.title}
          </h2>
        </ScrollReveal>

        <ul className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((d, i) => (
            <li key={d.title}>
              <ScrollReveal delay={(i % 3) * 0.07} className="h-full">
                <article className="group relative h-full overflow-hidden rounded-3xl border border-blush/15 bg-blush/5 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:bg-blush/10">
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-gold to-rose-soft transition-transform duration-500 group-hover:scale-x-100" />
                  <p className="font-display text-4xl font-semibold leading-none text-gold">{d.year || "✦"}</p>
                  <h3 className="mt-4 font-display text-xl font-semibold leading-snug">{d.title}</h3>
                  {d.org && <p className="mt-2 text-sm text-blush/70">{d.org}</p>}
                </article>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
