import Image from "next/image";
import data from "@/data/partenaires.json";
import ScrollReveal from "./ScrollReveal";

/** Pastille de logo : image si `logo` est renseigné, sinon initiale sur dégradé. */
function Badge({ name, logo, wide = false }: { name: string; logo?: string; wide?: boolean }) {
  return logo ? (
    <Image
      src={logo}
      alt=""
      width={wide ? 112 : 64}
      height={64}
      className={`h-16 shrink-0 rounded-2xl bg-white object-contain ${wide ? "w-28 p-2.5" : "w-16 p-1.5"}`}
    />
  ) : (
    <span
      aria-hidden="true"
      className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#e0207f] to-[#ff7a4d] font-display text-2xl font-extrabold text-white shadow-lg shadow-rose-deep/25"
    >
      {name.charAt(0)}
    </span>
  );
}

/**
 * Partenaires & institutions : une seule rangée qui défile en continu (CSS pur, transform seulement).
 * Pause au survol ou au focus ; bords fondus ; la liste est dupliquée pour une boucle sans saut
 * (le doublon est masqué aux lecteurs d'écran). Mouvement réduit : rangée défilable à la main.
 */
export default function Partenaires() {
  const items = data.items as { name: string; relation: string; logo?: string; logoWide?: boolean }[];

  return (
    <section id="partenaires" aria-labelledby="partenaires-title" className="scroll-mt-20 overflow-hidden py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ScrollReveal className="mb-12 max-w-3xl sm:mb-14">
          <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-rose-deep sm:text-sm">
            <span aria-hidden="true" className="h-px w-10 bg-gold" />
            {data.eyebrow}
          </p>
          <h2 id="partenaires-title" className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            {data.title}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-plum/75">{data.intro}</p>
        </ScrollReveal>
      </div>

      <div
        className="marquee overflow-x-auto py-6 motion-safe:overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]"
        role="region"
        aria-label="Partenaires et institutions"
      >
        <ul className="marquee-track items-stretch gap-5 pr-5" style={{ animationDuration: "55s" }}>
          {[...items, ...items].map((p, i) => (
            <li key={i} aria-hidden={i >= items.length} className="shrink-0">
              <div className="group relative flex h-full w-[19rem] items-center gap-4 overflow-hidden rounded-3xl border border-rose-soft/60 bg-white/55 p-5 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-2 hover:border-rose-deep/50 hover:shadow-2xl hover:shadow-rose-deep/20">
                <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gold/30 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                <Badge name={p.name} logo={p.logo} wide={p.logoWide} />
                <div className="relative min-w-0">
                  <h3 className="font-display text-lg font-extrabold leading-snug">{p.name}</h3>
                  <p className="mt-0.5 text-sm leading-snug text-plum/70">{p.relation}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
