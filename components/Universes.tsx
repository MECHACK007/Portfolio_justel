import Image from "next/image";
import Link from "next/link";
import data from "@/data/universes.json";
import initiatives from "@/data/initiatives.json";
import { getSectionItems } from "@/server/services/sections";
import Section from "./Section";
import ScrollReveal from "./ScrollReveal";
import SiteLink from "./SiteLink";

/** Thèmes visuels des 3 panneaux : clair / sombre (contraste central) / chaud. */
const themes = [
  { card: "bg-white text-plum border-transparent", role: "text-rose-deep", num: "text-rose-deep", muted: "text-plum/75", rule: "border-plum/10", stat: "text-rose-deep", statLabel: "text-plum/65", ghost: "border-plum text-plum hover:bg-plum hover:text-blush" },
  { card: "bg-plum text-blush border-transparent", role: "text-gold", num: "text-blush", muted: "text-blush/80", rule: "border-white/15", stat: "text-gold", statLabel: "text-blush/70", ghost: "border-blush text-blush hover:bg-blush hover:text-plum" },
  { card: "bg-white text-plum border-transparent", role: "text-rose-deep", num: "text-rose-deep", muted: "text-plum/75", rule: "border-plum/10", stat: "text-rose-deep", statLabel: "text-plum/65", ghost: "border-plum text-plum hover:bg-plum hover:text-blush" },
];

/**
 * Mes univers : WomanCode, Lamuka Communication, Académie Digitale. Chaque panneau a une ancre
 * (#womancode, #lamuka, #academie) utilisée par le menu. Desktop : le panneau survolé (ou focalisé)
 * s'élargit via flex-grow, CSS pur. Mobile : cartes empilées.
 */
export default async function Universes() {
  const items = await getSectionItems<(typeof data.items)[number]>("universes");
  return (
    <Section id="univers" eyebrow={data.eyebrow} title={data.title}>
      <ul className="flex flex-col gap-5 lg:min-h-[40rem] lg:flex-row">
        {items.map((u, i) => {
          const t = themes[i % themes.length];
          return (
            <li
              key={u.id}
              id={u.id}
              className="min-w-0 scroll-mt-28 lg:flex-1 lg:transition-[flex-grow] lg:duration-500 lg:ease-out lg:hover:grow-[1.7] lg:focus-within:grow-[1.7]"
            >
              <ScrollReveal delay={i * 0.1} className="h-full">
                <article
                  className={`relative flex h-full flex-col justify-between gap-8 overflow-hidden rounded-[2rem] border p-7 shadow-[0_18px_50px_-18px_rgba(27,21,32,0.25)] sm:p-9 ${t.card}`}
                >
                  {/* Numéro en filigrane */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-3 -top-8 font-display text-[10rem] font-semibold leading-none opacity-[0.07] ${t.num}`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <div className="relative lg:min-w-[17rem]">
                    <div className="flex items-center gap-4">
                      {u.logo && <Image src={u.logo} alt={`Logo ${u.name}`} width={160} height={96} className="h-20 w-32 shrink-0 rounded-2xl bg-white object-contain p-1.5 shadow-md ring-1 ring-black/5" />}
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
                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                      {"moreHref" in u && u.moreHref && (
                        <Link href={u.moreHref} className="btn btn-primary group w-full sm:w-auto" aria-label={`${data.more} sur ${u.name}`}>
                          {data.more}
                          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                        </Link>
                      )}
                      {u.url && (
                        <SiteLink
                          href={u.url}
                          name={u.name}
                          className={`btn group w-full sm:w-auto ${"moreHref" in u && u.moreHref ? `border-[1.5px] ${t.ghost}` : "btn-primary"}`}
                        >
                          {data.cta}
                          <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
                        </SiteLink>
                      )}
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            </li>
          );
        })}
      </ul>
      <ScrollReveal className="mt-12 flex justify-center">
        <Link href="/realisations" className="btn btn-ghost group !px-8 !py-4 shadow-md shadow-plum/10">
          {initiatives.homeCta}
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </Link>
      </ScrollReveal>
    </Section>
  );
}
