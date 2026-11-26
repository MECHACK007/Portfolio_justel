import Image from "next/image";
import data from "@/data/universes.json";
import Section from "./Section";
import ScrollReveal from "./ScrollReveal";

const tints = ["from-petal to-blush", "from-rose-soft/40 to-petal/60", "from-blush to-petal"];

/**
 * Mes univers : 3 panneaux. Desktop : le panneau survolé (ou focalisé) s'élargit via
 * flex-grow, les autres se réduisent — CSS pur, aucun JS. Mobile : cartes empilées.
 */
export default function Universes() {
  return (
    <Section id="univers" eyebrow={data.eyebrow} title={data.title}>
      <ul className="flex flex-col gap-5 lg:h-[34rem] lg:flex-row">
        {data.items.map((u, i) => (
          <li
            key={u.id}
            className="min-w-0 lg:flex-1 lg:transition-[flex-grow] lg:duration-500 lg:ease-out lg:hover:grow-[1.8] lg:focus-within:grow-[1.8]"
          >
            <ScrollReveal delay={i * 0.1} className="h-full">
              <article
                className={`flex h-full flex-col justify-between gap-8 overflow-hidden rounded-[2rem] border border-rose-soft/40 bg-gradient-to-br ${tints[i]} p-7 shadow-lg shadow-rose-deep/5 sm:p-9`}
              >
                <div className="lg:min-w-[17rem]">
                  <div className="flex items-center gap-4">
                    <Image src={u.logo} alt="" width={56} height={56} className="h-14 w-14 rounded-2xl" />
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-deep">{u.role}</p>
                  </div>
                  <h3 className="mt-6 font-display text-3xl font-semibold leading-tight sm:text-4xl">{u.name}</h3>
                  <p className="mt-3 text-base leading-relaxed text-plum/80">{u.hook}</p>
                </div>

                <div className="lg:min-w-[17rem]">
                  <dl className="mb-6 grid grid-cols-2 gap-4 border-t border-plum/10 pt-5">
                    {u.stats.map((s) => (
                      <div key={s.label}>
                        <dd className="font-display text-2xl font-semibold text-rose-deep">{s.value}</dd>
                        <dt className="text-xs text-plum/70">{s.label}</dt>
                      </div>
                    ))}
                  </dl>
                  <a
                    href={u.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary w-full sm:w-auto"
                    aria-label={`${data.cta} ${u.name} (nouvel onglet)`}
                  >
                    {data.cta} <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </article>
            </ScrollReveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
