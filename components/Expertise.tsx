import data from "@/data/expertise.json";
import { getSectionItems } from "@/server/services/sections";
import Section from "./Section";
import Link from "next/link";
import ScrollReveal from "./ScrollReveal";
import { ArrowRight } from "./icons";

/** Domaines d'expertise : liste numérotée en grandes capitales (une ligne par domaine), puis certifications. */
export default async function Expertise() {
  const items = await getSectionItems<(typeof data.items)[number]>("expertise");
  return (
    <Section id="expertise" eyebrow={data.eyebrow} title={data.title}>
      <ScrollReveal>
        <ul className="mx-auto max-w-5xl border-b border-plum/15">
          {items.map((it, i) => (
            <li key={it.title} className="group border-t border-plum/15 transition-colors duration-300 hover:bg-white/60">
              <Link
                href={`/expertise/${it.slug}`}
                aria-label={`${it.title} : en savoir plus`}
                className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-2 py-5 sm:grid-cols-[4.5rem_1fr_auto] sm:gap-6 sm:px-4 sm:py-7"
              >
                <span className="font-display text-sm font-extrabold tracking-widest text-rose-deep sm:text-base">{String(i + 1).padStart(2, "0")}</span>
                <span className="block min-w-0 transition-transform duration-300 group-hover:translate-x-1">
                  <span className="block font-display text-lg font-extrabold uppercase leading-tight sm:text-3xl">{it.title}</span>
                  <span className="mt-1 block text-sm leading-snug text-plum/65 sm:text-base">{it.text}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 place-items-center rounded-full border border-plum/70 bg-white text-plum transition-all duration-300 group-hover:translate-x-1 group-hover:border-rose-deep group-hover:bg-rose-deep group-hover:text-white sm:h-12 sm:w-12"
                >
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </ScrollReveal>

      <ScrollReveal className="mx-auto mt-12 max-w-5xl">
        <p className="flex flex-wrap items-center gap-3">
          <span className="font-script text-2xl font-bold text-rose-deep">{data.alsoTitle}</span>
          {data.also.map((a) => (
            <span key={a} className="rounded-full border border-plum/15 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider shadow-sm">
              {a}
            </span>
          ))}
        </p>
      </ScrollReveal>
    </Section>
  );
}
