import stats from "@/data/stats.json";
import Counter from "./Counter";
import ScrollReveal from "./ScrollReveal";

/** Chiffres clés : bande rose intense, compteurs animés au scroll. */
export default function Stats() {
  return (
    <section aria-label={stats.title} className="px-5 py-16 sm:px-8 sm:py-24">
      <ScrollReveal className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-rose-deep to-[#A8245A] px-6 py-12 text-white shadow-2xl shadow-rose-deep/30 sm:px-12 sm:py-16">
          {/* Décor : cercles lumineux */}
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-10 h-64 w-64 rounded-full bg-rose-soft/20 blur-2xl" />

          <dl className="relative grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4 lg:gap-0">
            {stats.items.map((s, i) => (
              <div
                key={s.label}
                className={`text-center ${i > 0 ? "lg:border-l lg:border-white/20" : ""}`}
              >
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
    </section>
  );
}
