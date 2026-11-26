import Image from "next/image";
import { profile } from "@/lib/profile";
import AnimatedName from "./AnimatedName";
import RotatingTitles from "./RotatingTitles";
import Reveal from "./Reveal";
import ContactTrigger from "./ContactTrigger";

/** Hero plein écran. Composant serveur : seules les parties animées sont des îlots client. */
export default function Hero() {
  const { hero } = profile;

  return (
    <section id="top" className="relative flex min-h-svh items-center overflow-hidden pb-16 pt-28 sm:pt-32">
      {/* Halos décoratifs statiques */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-10 h-[28rem] w-[28rem] rounded-full bg-petal blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-rose-soft/25 blur-3xl" />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        {/* Texte */}
        <div className="order-2 lg:order-1">
          <Reveal>
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-plum/70 sm:text-sm">
              {profile.location}
            </p>
          </Reveal>

          <AnimatedName
            text={profile.name}
            className="font-display text-[2.75rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl xl:text-8xl"
          />

          <Reveal delay={0.35} className="mt-6">
            <RotatingTitles
              titles={profile.titles}
              className="font-display text-lg italic text-rose-deep sm:text-2xl"
            />
          </Reveal>

          <Reveal delay={0.5} className="mt-8 max-w-xl">
            <blockquote className="border-l-2 border-gold pl-5 text-base leading-relaxed text-plum/85 sm:text-lg">
              {profile.tagline}
            </blockquote>
          </Reveal>

          <Reveal delay={0.65} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ContactTrigger className="btn btn-primary">{hero.primaryCta}</ContactTrigger>
            <a href={hero.secondaryHref} className="btn btn-ghost">
              {hero.secondaryCta}
            </a>
          </Reveal>
        </div>

        {/* Photo : masque en arche */}
        <Reveal delay={0.2} className="order-1 mx-auto w-full max-w-[13rem] sm:max-w-sm lg:order-2 lg:max-w-md">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-petal ring-1 ring-rose-soft/50">
            <Image
              src={hero.photo}
              alt={hero.photoAlt}
              fill
              priority
              sizes="(min-width: 1024px) 28rem, 90vw"
              className="object-cover"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
