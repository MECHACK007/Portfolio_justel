import Image from "next/image";
import { profile, links } from "@/shared/profile";
import Reveal from "./Reveal";
import ContactTrigger from "./ContactTrigger";
import { Facebook, LinkedIn, WhatsApp } from "./icons";

/** Mot du titre qui monte depuis un masque (CSS pur). */
function W({ i, className = "", children }: { i: number; className?: string; children: React.ReactNode }) {
  return (
    <span className="inline-block overflow-hidden pb-[0.1em] pr-[0.08em] align-bottom">
      <span className={`word inline-block ${className}`} style={{ "--d": `${i * 0.18}s` } as React.CSSProperties}>
        {children}
      </span>
    </span>
  );
}

const socials = [
  { label: "LinkedIn", href: links.linkedin, Icon: LinkedIn },
  { label: "Facebook", href: links.facebook, Icon: Facebook },
  { label: "WhatsApp", href: links.whatsapp, Icon: WhatsApp },
];

/**
 * Hero éditorial : salutation, nom en deux temps (plein / contour), « Je suis » + titre manuscrit,
 * accroche, titres, réseaux, portrait en cercle avec grilles de points et pastilles, puis bande défilante.
 */
export default function Hero() {
  const { hero } = profile;
  const ticker = [...hero.keywords, ...hero.bands];
  const loop = [...ticker, ...ticker, ...ticker];

  return (
    <>
      <section id="top" className="relative overflow-hidden px-5 pb-20 pt-28 sm:px-8 sm:pt-36">
        {/* Mot géant en filigrane */}
        <span
          aria-hidden="true"
          className="ghost absolute -left-6 bottom-6 whitespace-nowrap text-[clamp(7rem,24vw,22rem)] sm:bottom-2"
        >
          {hero.ghost}
        </span>

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          {/* ---------- Texte ---------- */}
          <div className="order-2 min-w-0 lg:order-1">
            <Reveal>
              <p className="text-sm font-bold uppercase tracking-[0.22em] sm:text-base">
                {hero.greeting} <span className="text-rose-deep">{hero.greetingAccent}</span>
              </p>
            </Reveal>

            <h1 className="mt-3 font-display text-[clamp(3.1rem,9.4vw,7.4rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.01em]">
              <span className="block">
                <W i={0} className="name-solid">
                  Do-Justel
                </W>
              </span>
              <span className="block">
                <W i={1} className="name-outline">
                  Pianda
                </W>
              </span>
            </h1>

            <Reveal delay={0.45} className="mt-7 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="text-sm font-bold uppercase tracking-[0.22em] sm:text-base">{hero.iAm}</span>
              <span
                className="title-cycle relative inline-grid max-w-full border-b-[3px] border-rose-deep pb-1 font-script text-3xl font-bold leading-none sm:text-4xl"
                style={{ "--n": profile.titles.length } as React.CSSProperties}
              >
                <span className="sr-only">{profile.titles.join(", ")}</span>
                {profile.titles.map((t, i) => (
                  <span key={t} aria-hidden="true" style={{ "--i": i } as React.CSSProperties}>
                    {t}
                  </span>
                ))}
              </span>
            </Reveal>

            <Reveal delay={0.55} className="mt-6 max-w-xl">
              <p className="text-base leading-relaxed text-plum/75 sm:text-lg">{profile.tagline}</p>
            </Reveal>

            <Reveal delay={0.62} className="mt-5 max-w-xl">
              <ul className="flex flex-wrap gap-2" aria-label="Titres">
                {profile.titles.map((t) => (
                  <li key={t} className="rounded-full border border-plum/15 bg-white/50 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-plum/80">
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.7} className="mt-8 flex flex-wrap items-center gap-3">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-full bg-plum text-blush transition-transform duration-300 hover:-translate-y-1 hover:bg-rose-deep"
                >
                  <Icon className="h-[1.1rem] w-[1.1rem]" />
                </a>
              ))}
            </Reveal>

            <Reveal delay={0.8} className="mt-8 flex flex-wrap items-center gap-6">
              <ContactTrigger className="btn btn-ghost !px-8 !py-4 shadow-md shadow-plum/10">{hero.primaryCta}</ContactTrigger>
              <a href={hero.secondaryHref} className="group flex items-center gap-3 text-sm font-bold uppercase tracking-[0.12em]">
                <span aria-hidden="true" className="h-px w-10 bg-plum transition-all duration-300 group-hover:w-14 group-hover:bg-rose-deep" />
                {hero.secondaryCta}
              </a>
            </Reveal>
          </div>

          {/* ---------- Portrait en cercle ---------- */}
          <Reveal delay={0.2} className="order-1 mx-auto w-full max-w-[19rem] sm:max-w-md lg:order-2 lg:max-w-none">
            <div className="relative mx-auto aspect-square w-full lg:max-w-[34rem]">
              <div aria-hidden="true" className="dots absolute -right-2 top-[8%] h-28 w-28 text-plum/70 sm:-right-6 sm:h-36 sm:w-36" />
              <div aria-hidden="true" className="dots absolute -left-4 bottom-[6%] h-24 w-24 text-rose-deep/70 sm:-left-8 sm:h-32 sm:w-32" />

              <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 rounded-full border-2 border-plum sm:translate-x-4 sm:translate-y-4" />
              <div className="relative h-full w-full overflow-hidden rounded-full bg-petal shadow-2xl shadow-plum/20">
                <Image
                  src={hero.photo}
                  alt={hero.photoAlt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 34rem, 90vw"
                  className="object-cover"
                  style={{ objectPosition: "64% 38%" }}
                />
              </div>

              {/* Pastilles flottantes */}
              <p className="float-y absolute -left-2 top-1 flex items-center gap-2 rounded-full bg-white py-2 pl-4 pr-5 shadow-xl shadow-plum/15 sm:-left-8 sm:top-[46%] sm:py-2.5 sm:pl-5 sm:pr-6">
                <span className="font-display text-xl font-extrabold sm:text-3xl">{hero.pills[0].big}</span>
                <span className="max-w-[6.5rem] text-[0.6rem] font-bold uppercase leading-tight tracking-wider text-rose-deep sm:text-[0.68rem]">{hero.pills[0].label}</span>
              </p>
              <p className="float-y absolute -right-2 bottom-2 flex items-center gap-2 rounded-full bg-white py-2 pl-4 pr-5 shadow-xl shadow-plum/15 [animation-delay:-2.5s] sm:-right-8 sm:bottom-[10%] sm:py-2.5 sm:pl-5 sm:pr-6">
                <span className="font-display text-xl font-extrabold sm:text-3xl">{hero.pills[1].big}</span>
                <span className="max-w-[6.5rem] text-[0.6rem] font-bold uppercase leading-tight tracking-wider text-rose-deep sm:text-[0.68rem]">{hero.pills[1].label}</span>
              </p>
            </div>
          </Reveal>
        </div>

        {/* Citation */}
        <Reveal delay={0.9} className="relative mx-auto mt-20 max-w-4xl text-center sm:mt-24">
          <blockquote>
            <p className="font-script text-3xl font-medium leading-snug sm:text-4xl lg:text-5xl">
              <span aria-hidden="true" className="mr-1 text-rose-deep">«</span>
              {profile.quote}
              <span aria-hidden="true" className="ml-1 text-rose-deep">»</span>
            </p>
          </blockquote>
        </Reveal>
      </section>

      {/* Bande défilante : domaines et chiffres */}
      <div className="marquee overflow-hidden bg-plum py-4 text-blush" aria-label="Domaines d'expertise et chiffres clés">
        <ul className="marquee-track items-center gap-8 pr-8">
          {loop.map((k, i) => (
            <li key={i} aria-hidden={i >= ticker.length} className="flex items-center gap-8 whitespace-nowrap text-sm font-bold uppercase tracking-[0.2em] sm:text-base">
              {k}
              <span aria-hidden="true" className="text-gold">
                ✦
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
