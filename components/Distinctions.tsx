import data from "@/data/distinctions.json";
import { getSectionItems } from "@/server/services/sections";
import ScrollReveal from "./ScrollReveal";
import SectionHead from "./SectionHead";
import { Award } from "./icons";

/** Distinctions : grille de 3 colonnes (icône ronde, intitulé, année en accent), comme une page « Réseaux & distinctions ». */
export default async function Distinctions() {
  const items = await getSectionItems<(typeof data.items)[number]>("distinctions");
  return (
    <section id="distinctions" aria-labelledby="distinctions-title" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead id="distinctions-title" eyebrow={data.eyebrow} title={data.title} />

        <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((d, i) => (
            <li key={d.title}>
              <ScrollReveal delay={(i % 3) * 0.07} className="h-full">
                <article className="group h-full">
                  <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full border border-plum/80 bg-white text-rose-deep shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-rose-deep group-hover:text-white">
                    <Award className="h-5 w-5" />
                  </span>
                  <div className="mt-5 flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-xl font-extrabold leading-snug sm:text-2xl">{d.title}</h3>
                    <span className="shrink-0 text-sm font-extrabold uppercase tracking-wider text-rose-deep">{d.year || "★"}</span>
                  </div>
                  {d.org && <p className="mt-2 leading-relaxed text-plum/65">{d.org}</p>}
                </article>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
