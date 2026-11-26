import stats from "@/data/stats.json";
import Counter from "./Counter";
import ScrollReveal from "./ScrollReveal";

/** Chiffres clés : compteurs animés au scroll. */
export default function Stats() {
  return (
    <section aria-label={stats.title} className="bg-gradient-to-b from-petal/60 to-blush py-16 sm:py-24">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-12 px-5 sm:px-8 lg:grid-cols-4">
        {stats.items.map((s, i) => (
          <ScrollReveal key={s.label} delay={i * 0.08} className="text-center">
            <dd className="font-display text-5xl font-semibold text-rose-deep sm:text-6xl lg:text-7xl">
              <Counter value={s.value} suffix={s.suffix} />
            </dd>
            <dt className="mt-3 text-sm font-medium uppercase tracking-widest text-plum/75">{s.label}</dt>
          </ScrollReveal>
        ))}
      </dl>
    </section>
  );
}
