import Image from "next/image";
import { profile } from "@/lib/profile";
import AnimatedName from "./AnimatedName";
import RotatingTitles from "./RotatingTitles";
import Reveal from "./Reveal";
import ContactTrigger from "./ContactTrigger";

/** Hero plein écran. Composant serveur ; toutes les décorations sont en CSS (transform/opacity). */
export default function Hero() {
  const { hero } = profile;
  const keywords = [...hero.keywords, ...hero.keywords];

  return (
    <>
      <section id="top" className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden pb-16 pt-28 sm:pt-32">
        {/* Fond : trois halos colorés qui dérivent lentement */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="blob absolute -right-24 top-0 h-[32rem] w-[32rem] rounded-full bg-rose-soft/60 blur-3xl" />
          <div className="blob absolute -left-32 bottom-[-6rem] h-[26rem] w-[26rem] rounded-full bg-petal blur-3xl [animation-delay:-6s]" />
          <div className="blob absolute left-1/3 top-1/4 h-72 w-72 rounded-full bg-rose-deep/15 blur-3xl [animation-delay:-11s]" />
        </div>

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          {/* Texte */}
          <div className="order-2 lg:order-1">
            <Reveal>
              <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-plum/70 sm:text-sm">
                <span aria-hidden="true" className="h-px w-10 bg-gold" />
                {profile.location}
              </p>
            </Reveal>

            <AnimatedName
              text={profile.name}
              accentLast
              className="font-display text-[2.75rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl xl:text-8xl"
            />

            <Reveal delay={0.35} className="mt-6">
              <RotatingTitles titles={profile.titles} className="font-display text-lg italic text-rose-deep sm:text-2xl" />
            </Reveal>

            <Reveal delay={0.5} className="mt-8 max-w-xl">
              <blockquote className="border-l-2 border-gold pl-5 text-base leading-relaxed text-plum/85 sm:text-lg">
                {profile.tagline}
              </blockquote>
            </Reveal>

            <Reveal delay={0.65} className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ContactTrigger className="btn btn-primary shadow-lg shadow-rose-deep/30">{hero.primaryCta}</ContactTrigger>
              <a href={hero.secondaryHref} className="btn btn-ghost">
                {hero.secondaryCta}
              </a>
            </Reveal>
          </div>

          {/* Photo : arche + cadre décalé + badge rotatif + étiquettes flottantes */}
          <Reveal delay={0.2} className="order-1 mx-auto w-full max-w-[13rem] sm:max-w-sm lg:order-2 lg:max-w-md">
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-4 translate-y-4 rounded-t-[999px] rounded-b-[2rem] border-2 border-rose-deep/40 sm:translate-x-6 sm:translate-y-6"
              />
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-petal shadow-2xl shadow-rose-deep/20 ring-1 ring-rose-soft/50">
                <Image
                  src={hero.photo}
                  alt={hero.photoAlt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 28rem, 90vw"
                  className="object-cover"
                />
              </div>

              {/* Badge circulaire qui tourne */}
              <div aria-hidden="true" className="absolute -left-5 top-8 h-24 w-24 sm:-left-10 sm:h-32 sm:w-32">
                <div className="spin-slow grid h-full w-full place-items-center rounded-full bg-plum shadow-xl">
                  <svg viewBox="0 0 100 100" className="h-full w-full">
                    <defs>
                      <path id="badge-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                    </defs>
                    <text fill="#FFF5F7" fontSize="7.2" fontWeight="600" className="uppercase">
                      <textPath href="#badge-circle" textLength="228" lengthAdjust="spacing">{hero.badge}</textPath>
                    </text>
                  </svg>
                </div>
                <span className="absolute inset-0 grid place-items-center text-xl text-gold">✦</span>
              </div>

              {/* Étiquettes flottantes (desktop/tablette) */}
              <p className="float-y absolute -right-4 bottom-24 hidden items-center gap-2 rounded-2xl bg-blush px-4 py-2.5 text-sm font-semibold shadow-xl shadow-rose-deep/15 sm:flex lg:-right-10">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-rose-deep" />
                {hero.chips[0].label}
              </p>
              <p className="float-y absolute -left-6 bottom-10 hidden items-center gap-2 rounded-2xl bg-blush px-4 py-2.5 text-sm font-semibold shadow-xl shadow-rose-deep/15 [animation-delay:-2.5s] sm:flex lg:-left-12">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-gold" />
                {hero.chips[1].label}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Bandeau de mots-clés : contraste sombre qui ancre le hero */}
      <div className="marquee overflow-hidden bg-plum py-4 text-blush" aria-label="Domaines d'expertise">
        <ul className="marquee-track items-center gap-8 pr-8">
          {keywords.map((k, i) => (
            <li key={i} aria-hidden={i >= hero.keywords.length} className="flex items-center gap-8 whitespace-nowrap font-display text-lg italic sm:text-xl">
              {k}
              <span aria-hidden="true" className="text-gold">✦</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
