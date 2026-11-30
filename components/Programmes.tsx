import Image from "next/image";
import data from "@/data/programmes.json";
import { getSectionItems } from "@/server/services/sections";
import ScrollReveal from "./ScrollReveal";

/** Teintes aubergine : chaque carte est un peu plus claire que la précédente. */
const tones = ["#1c0f24", "#26112f", "#301339", "#3a1544", "#44174f"];

/**
 * Programmes WomanCode : cartes collantes (position: sticky) qui s'empilent au défilement.
 * CSS pur, aucune animation JS. Sous lg, les cartes restent empilées normalement.
 */
export default async function Programmes() {
  const items = await getSectionItems<(typeof data.items)[number]>("programmes");
  return (
    <section id="programmes" aria-labelledby="programmes-title" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-plum/60 sm:text-sm">( {data.eyebrow} )</p>
          <h2 id="programmes-title" className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Des programmes qui <span className="grad-text">changent</span> des vies
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-plum/75">{data.intro}</p>
        </ScrollReveal>

        <ol className="space-y-5 lg:space-y-0">
          {items.map((p, i) => (
            <li key={p.name} className="lg:sticky" style={{ top: `${6 + i * 1.1}rem` }}>
              <article
                className="rounded-[2rem] p-5 text-blush shadow-2xl shadow-plum/30 sm:p-8 lg:mb-10"
                style={{ background: tones[i % tones.length] }}
              >
                <header className="flex items-baseline gap-4">
                  <span className="text-sm font-bold tabular-nums text-blush/60">
                    {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">{p.name}</h3>
                </header>

                <div className="relative mt-5 aspect-[16/8] lg:aspect-[16/6.5] overflow-hidden rounded-2xl bg-plum sm:mt-6">
                  <Image
                    src={p.img.startsWith("/") ? p.img : `/images/justel/${p.img}`}
                    alt={`Programme ${p.name}`}
                    fill
                    sizes="(min-width: 1152px) 1050px, 92vw"
                    className="object-cover"
                    style={{ objectPosition: p.pos }}
                  />
                </div>

                <dl className="mt-5 grid gap-5 border-t border-blush/15 pt-5 text-sm sm:grid-cols-3 sm:mt-6">
                  {p.meta.map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs font-semibold uppercase tracking-widest text-blush/55">{k}</dt>
                      <dd className="mt-1 text-base font-semibold leading-snug">{v}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            </li>
          ))}
        </ol>

        <ScrollReveal className="mt-6">
          <dl className="grid grid-cols-2 gap-6 rounded-[2rem] bg-white/50 p-6 text-center ring-1 ring-plum/10 sm:grid-cols-5 sm:p-8">
            {data.figures.map(([v, l]) => (
              <div key={l}>
                <dd className="font-display text-3xl font-extrabold grad-text sm:text-4xl">{v}</dd>
                <dt className="mt-1 text-xs font-semibold uppercase tracking-widest text-plum/60">{l}</dt>
              </div>
            ))}
          </dl>
        </ScrollReveal>
      </div>
    </section>
  );
}
