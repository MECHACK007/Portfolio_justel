import data from "@/data/realisations.json";
import Counter from "./Counter";
import ScrollReveal from "./ScrollReveal";

/** Mes réalisations : bande de chiffres animés + liste des réalisations. */
export default function Realisations() {
  return (
    <section id="realisations" aria-labelledby="realisations-title" className="scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <ScrollReveal className="mb-10 max-w-3xl">
          <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-rose-deep sm:text-sm">
            <span aria-hidden="true" className="h-px w-10 bg-gold" />
            {data.eyebrow}
          </p>
          <h2 id="realisations-title" className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            {data.title}
          </h2>
        </ScrollReveal>

        <ScrollReveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-rose-deep to-[#ff5a3c] px-6 py-12 text-white shadow-2xl shadow-rose-deep/30 sm:px-12 sm:py-16">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-10 h-64 w-64 rounded-full bg-rose-soft/20 blur-2xl" />
            <dl className="relative grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4 lg:gap-0">
              {data.stats.map((s, i) => (
                <div key={s.label} className={`text-center ${i > 0 ? "lg:border-l lg:border-white/20" : ""}`}>
                  <dd className="font-display text-5xl font-semibold leading-none sm:text-6xl lg:text-7xl">
                    <Counter value={s.value} suffix={s.suffix} />
                  </dd>
                  <span aria-hidden="true" className="mx-auto my-4 block h-px w-10 bg-white/60" />
                  <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-white/90 sm:text-sm">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </ScrollReveal>

        <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((it, i) => (
            <li key={it}>
              <ScrollReveal delay={(i % 3) * 0.06} className="h-full">
                <div className="flex h-full gap-4 rounded-2xl border border-rose-soft/50 bg-blush p-5 shadow-sm">
                  <span aria-hidden="true" className="mt-0.5 text-gold">✦</span>
                  <p className="leading-relaxed text-plum/85">{it}</p>
                </div>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
