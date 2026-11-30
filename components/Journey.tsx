import data from "@/data/journey.json";
import { getSectionItems } from "@/server/services/sections";
import SectionHead from "./SectionHead";
import ScrollReveal from "./ScrollReveal";
import ReasonLink from "./ReasonLink";
import JourneyList from "./JourneyList";
import { ArrowRight } from "./icons";

/**
 * Mon parcours : en-tête « affiche », texte d'introduction, puis liste d'étapes dépliables (JourneyList),
 * conclusion et appel à l'action. Aucun effet 3D : lisible et rapide sur tous les appareils.
 */
export default async function Journey() {
  const items = await getSectionItems<(typeof data.items)[number]>("journey");
  const cta = items.find((i) => "cta" in i && i.cta)?.cta;
  return (
    <section id="parcours" aria-labelledby="parcours-title" className="scroll-mt-20 overflow-hidden bg-petal/60 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead id="parcours-title" eyebrow={data.eyebrow} title={data.title} intro={data.intro} ghost="Parcours" compact />

        <ScrollReveal>
          <JourneyList items={items} />
        </ScrollReveal>

        <ScrollReveal className="mx-auto mt-14 max-w-3xl text-center">
          <p className="font-script text-2xl font-medium leading-snug sm:text-3xl">{data.outro}</p>
          {cta && (
            <ReasonLink reason="Collaboration / Communication" className="btn btn-primary mt-8 !px-8 !py-4">
              {cta} <ArrowRight className="h-4 w-4" />
            </ReasonLink>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
