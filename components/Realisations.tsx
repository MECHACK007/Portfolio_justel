import data from "@/data/realisations.json";
import { getSectionItems } from "@/server/services/sections";
import Counter from "./Counter";
import ScrollReveal from "./ScrollReveal";
import SectionHead from "./SectionHead";
import { Check } from "./icons";

/** Mes réalisations : bandeau de chiffres animés sur fond d'encre + liste de réalisations. */
export default async function Realisations() {
  const items = await getSectionItems<(typeof data.items)[number]>("realisations");
  return (
    <section id="realisations" aria-labelledby="realisations-title" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead id="realisations-title" eyebrow={data.eyebrow} title={data.title} />

        <ScrollReveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-plum px-6 py-12 text-blush shadow-2xl shadow-plum/25 sm:px-12 sm:py-16">
            <div aria-hidden="true" className="dots absolute -right-6 top-6 h-32 w-44 text-white/20" />
            <div aria-hidden="true" className="dots absolute -left-6 bottom-6 h-28 w-40 text-gold/40" />
            <dl className="relative grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4 lg:gap-0">
              {data.stats.map((s, i) => (
                <div key={s.label} className={`text-center ${i > 0 ? "lg:border-l lg:border-white/15" : ""}`}>
                  <dd className="font-display text-5xl font-extrabold leading-none text-white sm:text-6xl lg:text-7xl">
                    <Counter value={s.value} suffix={s.suffix} />
                  </dd>
                  <span aria-hidden="true" className="mx-auto my-4 block h-0.5 w-8 bg-gold" />
                  <dt className="text-xs font-bold uppercase tracking-[0.2em] text-blush/80 sm:text-sm">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </ScrollReveal>

        <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => (
            <li key={it}>
              <ScrollReveal delay={(i % 3) * 0.06} className="h-full">
                <div className="flex h-full gap-4 rounded-3xl bg-white p-6 shadow-[0_10px_40px_-14px_rgba(27,21,32,0.14)]">
                  <span aria-hidden="true" className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-rose-deep/10 text-rose-deep">
                    <Check className="h-4 w-4" />
                  </span>
                  <p className="leading-relaxed text-plum/80">{it}</p>
                </div>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
