import Image from "next/image";
import data from "@/data/universes.json";
import Section from "./Section";
import ScrollReveal from "./ScrollReveal";

/** Thèmes visuels des 3 panneaux : clair / sombre (contraste central) / chaud. */
const themes = [
  { card: "bg-gradient-to-br from-petal to-blush text-plum border-rose-soft/40", role: "text-rose-deep", num: "text-rose-deep", muted: "text-plum/80", rule: "border-plum/10", stat: "text-rose-deep", statLabel: "text-plum/70" },
  { card: "bg-gradient-to-br from-plum to-[#4A2438] text-blush border-white/10", role: "text-rose-soft", num: "text-blush", muted: "text-blush/80", rule: "border-white/15", stat: "text-gold", statLabel: "text-blush/70" },
  { card: "bg-gradient-to-br from-[#FFF1D6] to-petal text-plum border-gold/30", role: "text-rose-deep", num: "text-gold", muted: "text-plum/80", rule: "border-plum/10", stat: "text-rose-deep", statLabel: "text-plum/70" },
];

/**
 * Mes univers : 3 panneaux. Desktop : le panneau survolé (ou focalisé) s'élargit via
 * flex-grow, les autres se réduisent — CSS pur, aucun JS. Mobile : cartes empilées.
 */
export default function Universes() {
  return (
    <Section id="univers" eyebrow={data.eyebrow} title={data.title}>
      <ul className="flex flex-col gap-5 lg:h-[34rem] lg:flex-row">
        {data.items.map((u, i) => {
          const t = themes[i % themes.length];
          return (
            <li
              key={u.id}
              className="min-w-0 lg:flex-1 lg:transition-[flex-grow] lg:duration-500 lg:ease-out lg:hover:grow-[1.8] lg:focus-within:grow-[1.8]"
            >
              <ScrollReveal delay={i * 0.1} className="h-full">
                <article
                  className={`relative flex h-full flex-col justify-between gap-8 overflow-hidden rounded-[2rem] border p-7 shadow-xl shadow-rose-deep/10 sm:p-9 ${t.card}`}
                >
                  {/* Numéro en filigrane */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-3 -top-8 font-display text-[10rem] font-semibold leading-none opacity-[0.09] ${t.num}`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <div className="relative lg:min-w-[17rem]">
                    <div className="flex items-center gap-4">
                      <Image src={u.logo} alt="" width={56} height={56} className="h-14 w-14 rounded-2xl shadow-md" />
                      <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${t.role}`}>{u.role}</p>
                    </div>
                    <h3 className="mt-6 font-display text-3xl font-semibold leading-tight sm:text-4xl">{u.name}</h3>
                    <p className={`mt-3 text-base leading-relaxed ${t.muted}`}>{u.hook}</p>
                  </div>

                  <div className="relative lg:min-w-[17rem]">
                    <dl className={`mb-6 grid grid-cols-2 gap-4 border-t pt-5 ${t.rule}`}>
                      {u.stats.map((s) => (
                        <div key={s.label}>
                          <dd className={`font-display text-3xl font-semibold ${t.stat}`}>{s.value}</dd>
                          <dt className={`text-xs ${t.statLabel}`}>{s.label}</dt>
                        </div>
                      ))}
                    </dl>
                    <a
                      href={u.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary group w-full shadow-lg shadow-rose-deep/30 sm:w-auto"
                      aria-label={`${data.cta} ${u.name} (nouvel onglet)`}
                    >
                      {data.cta}
                      <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
                    </a>
                  </div>
                </article>
              </ScrollReveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
