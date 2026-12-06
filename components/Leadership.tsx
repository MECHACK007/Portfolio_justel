import data from "@/data/leadership.json";
import ScrollReveal from "./ScrollReveal";
import SectionHead from "./SectionHead";
import YaliJourney from "./YaliJourney";

/** Leadership & engagement citoyen : intro, 8 engagements, programme « On arrive chez vous », parcours YALI. */
export default function Leadership() {
  const f = data.featured;
  return (
    <section id="leadership" aria-labelledby="leadership-title" className="relative scroll-mt-20 overflow-hidden py-20 sm:py-28">
            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <SectionHead id="leadership-title" align="left" eyebrow={data.eyebrow} title={data.title} className="!mb-8 sm:!mb-8" />
            <ScrollReveal>
              <p className="text-lg leading-relaxed text-plum/80">{data.intro}</p>
              <p className="mt-5 leading-relaxed text-plum/70">{data.outro}</p>
            </ScrollReveal>
          </div>

          <ScrollReveal delay={0.1}>
            <div className="relative h-full overflow-hidden rounded-[2rem] bg-plum p-8 text-blush shadow-2xl shadow-plum/25 sm:p-10">
              <div aria-hidden="true" className="dots pointer-events-none absolute -right-4 top-4 h-28 w-36 text-gold/40" />
              <span className="relative inline-block rounded-full bg-rose-deep px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-white">{f.tag}</span>
              <h3 className="relative mt-5 font-display text-3xl font-extrabold uppercase leading-tight sm:text-4xl">« {f.title} »</h3>
              <span aria-hidden="true" className="relative my-5 block h-0.5 w-10 bg-gold" />
              <p className="relative text-lg leading-relaxed text-blush/85">{f.text}</p>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal className="mt-14">
          <h3 className="mb-5 font-script text-3xl font-bold text-rose-deep sm:text-4xl">{data.commitmentsTitle}</h3>
        </ScrollReveal>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.commitments.map((c, i) => (
            <li key={c}>
              <ScrollReveal delay={(i % 4) * 0.06} className="h-full">
                <div className="group flex h-full gap-4 rounded-3xl bg-white p-5 shadow-[0_10px_40px_-14px_rgba(27,21,32,0.14)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <span className="font-display text-xl font-extrabold tabular-nums text-rose-deep">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-medium leading-snug">{c}</span>
                </div>
              </ScrollReveal>
            </li>
          ))}
        </ul>

        <YaliJourney data={data.yali} />
      </div>
    </section>
  );
}
