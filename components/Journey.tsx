import dynamic from "next/dynamic";
import data from "@/data/journey.json";
import ScrollReveal from "./ScrollReveal";
import ReasonLink from "./ReasonLink";

// Chargé à part : le tunnel 3D est sous la ligne de flottaison
const JourneyTunnel = dynamic(() => import("./JourneyTunnel"));

/**
 * Mon parcours : section sombre en contraste avec le reste du site.
 * Introduction, puis tunnel 3D (fonctions occupées dans les cartes) dans JourneyTunnel.
 */
export default function Journey() {
  const cta = data.items.find((i) => "cta" in i && i.cta)?.cta;
  return (
    <section id="parcours" aria-labelledby="parcours-title" className="relative scroll-mt-0 bg-plum text-blush">
      {/* Transition douce depuis la section précédente */}
      <div aria-hidden="true" className="h-24 bg-gradient-to-b from-blush to-plum" />

      <div className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <ScrollReveal className="max-w-4xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-rose-soft sm:text-sm">{data.eyebrow}</p>
          <h2 id="parcours-title" className="font-display text-3xl font-semibold leading-[1.15] tracking-tight sm:text-4xl lg:text-5xl">
            {data.title}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-blush/75">{data.intro}</p>
        </ScrollReveal>

      </div>

      <JourneyTunnel items={data.items} />

      <div className="mx-auto max-w-4xl px-5 pb-6 pt-4 text-center sm:px-8">
        <ScrollReveal>
          <p className="font-display text-xl italic leading-relaxed text-blush/85 sm:text-2xl">{data.outro}</p>
          {cta && (
            <ReasonLink reason="Collaboration / Communication" className="btn btn-primary mt-8 px-8 py-4 text-base shadow-lg shadow-rose-deep/30">
              {cta} <span aria-hidden="true">→</span>
            </ReasonLink>
          )}
        </ScrollReveal>
      </div>

      <div aria-hidden="true" className="h-24 bg-gradient-to-b from-plum to-blush" />
    </section>
  );
}
