import data from "@/data/formations.json";
import { getSectionItems } from "@/server/services/sections";
import ReasonLink from "./ReasonLink";
import ScrollReveal from "./ScrollReveal";

/** Formations : une carte détaillée par programme (durée, format, niveau, public, tarif, programme, résultats). */
export default async function Formations() {
  const items = await getSectionItems<(typeof data.items)[number]>("formations");
  const L = data.labels;
  return (
    <section id="formations" aria-labelledby="form-title" className="scroll-mt-24 bg-petal/50 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ScrollReveal className="mb-12">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-rose-deep sm:text-sm">{data.eyebrow}</p>
          <h2 id="form-title" className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{data.title}</h2>
          <p className="mt-4 max-w-2xl text-lg text-plum/75">{data.intro}</p>
        </ScrollReveal>

        <ul className="grid gap-6 lg:grid-cols-2">
          {items.map((f, i) => {
            const meta = [
              [L.duration, f.duration],
              [L.format, f.format],
              [L.level, f.level],
              [L.audience, f.audience],
              [L.price, f.price],
              [L.session, f.session],
            ];
            return (
              <li key={f.id}>
                <ScrollReveal delay={(i % 2) * 0.08} className="h-full">
                  <article className="flex h-full flex-col rounded-[2rem] border border-rose-soft/40 bg-blush p-7 shadow-lg shadow-rose-deep/5 sm:p-9">
                    <span className="font-display text-sm font-semibold text-gold">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="mt-1 font-display text-2xl font-semibold leading-snug sm:text-3xl">{f.title}</h3>
                    <p className="mt-2 text-rose-deep">{f.tagline}</p>

                    <dl className="mt-6 grid gap-x-6 gap-y-3 border-y border-plum/10 py-5 text-sm sm:grid-cols-2">
                      {meta.map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-xs font-semibold uppercase tracking-widest text-plum/60">{k}</dt>
                          <dd className="mt-0.5 font-medium">{v}</dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-6 grid gap-6 sm:grid-cols-2">
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-plum/60">{L.topics}</h4>
                        <ul className="mt-2 space-y-1.5 text-sm">
                          {f.topics.map((t) => (
                            <li key={t} className="flex gap-2"><span aria-hidden="true" className="text-rose-deep">▸</span>{t}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-plum/60">{L.outcomes}</h4>
                        <ul className="mt-2 space-y-1.5 text-sm">
                          {f.outcomes.map((t) => (
                            <li key={t} className="flex gap-2"><span aria-hidden="true" className="text-gold">✦</span>{t}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-auto pt-7">
                      <ReasonLink reason="Formation" className="btn btn-primary shadow-lg shadow-rose-deep/30">
                        {data.cta} <span aria-hidden="true">→</span>
                      </ReasonLink>
                    </div>
                  </article>
                </ScrollReveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
