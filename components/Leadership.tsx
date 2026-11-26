import data from "@/data/leadership.json";
import ScrollReveal from "./ScrollReveal";

/** Leadership & engagement citoyen : intro, 8 engagements, programme « On arrive chez vous ». */
export default function Leadership() {
  const f = data.featured;
  return (
    <section id="leadership" aria-labelledby="leadership-title" className="relative scroll-mt-20 overflow-hidden py-20 sm:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-10 h-96 w-96 rounded-full bg-petal blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <ScrollReveal>
            <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-rose-deep sm:text-sm">
              <span aria-hidden="true" className="h-px w-10 bg-gold" />
              {data.eyebrow}
            </p>
            <h2 id="leadership-title" className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
              {data.title}
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-plum/80">{data.intro}</p>
            <p className="mt-5 leading-relaxed text-plum/70">{data.outro}</p>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <div className="relative h-full overflow-hidden rounded-[2rem] bg-gradient-to-br from-rose-deep to-[#ff5a3c] p-8 text-white shadow-2xl shadow-rose-deep/30 sm:p-10">
              <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10" />
              <span className="relative inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]">{f.tag}</span>
              <h3 className="relative mt-4 font-display text-3xl font-semibold sm:text-4xl">« {f.title} »</h3>
              <span aria-hidden="true" className="relative my-5 block h-px w-12 bg-white/60" />
              <p className="relative text-lg leading-relaxed text-white/90">{f.text}</p>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal className="mt-14">
          <h3 className="mb-5 font-display text-2xl font-semibold sm:text-3xl">{data.commitmentsTitle}</h3>
        </ScrollReveal>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.commitments.map((c, i) => (
            <li key={c}>
              <ScrollReveal delay={(i % 4) * 0.06} className="h-full">
                <div className="group flex h-full gap-4 rounded-2xl border border-rose-soft/50 bg-blush p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-rose-deep/50 hover:shadow-lg hover:shadow-rose-deep/10">
                  <span className="font-display text-xl font-semibold tabular-nums text-gold">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-medium leading-snug">{c}</span>
                </div>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
