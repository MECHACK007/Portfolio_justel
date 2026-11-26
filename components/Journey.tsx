import dynamic from "next/dynamic";
import data from "@/data/journey.json";
import ScrollReveal from "./ScrollReveal";

// Chargé à part : le tunnel 3D est sous la ligne de flottaison
const JourneyTunnel = dynamic(() => import("./JourneyTunnel"));

/**
 * Mon histoire · Parcours : section sombre en contraste avec le reste du site.
 * Le tunnel 3D (CSS 3D + scroll) est dans JourneyTunnel.
 */
export default function Journey() {
  return (
    <section id="parcours" aria-labelledby="parcours-title" className="relative scroll-mt-0 bg-plum text-blush">
      {/* Transition douce depuis la section précédente */}
      <div aria-hidden="true" className="h-24 bg-gradient-to-b from-blush to-plum" />

      <div className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <ScrollReveal className="max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-rose-soft sm:text-sm">{data.eyebrow}</p>
          <h2 id="parcours-title" className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            {data.title}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-blush/70">{data.intro}</p>
        </ScrollReveal>
      </div>

      <JourneyTunnel items={data.items} />

      <div aria-hidden="true" className="h-24 bg-gradient-to-b from-plum to-blush" />
    </section>
  );
}
