import Link from "next/link";
import Image from "next/image";
import { profile } from "@/shared/profile";
import { findCv } from "@/server/services/cv";
import ScrollReveal from "./ScrollReveal";

/** À propos : « Qui suis-je ? », vision, mission, CV à télécharger, puis citation signature. */
export default function About() {
  const { about } = profile;
  const [first, ...rest] = about.paragraphs;
  const cv = findCv();

  return (
    <section id="apropos" aria-labelledby="apropos-title" className="relative scroll-mt-20 overflow-hidden py-20 sm:py-28">
      
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          {/* Photo : cartes inclinées empilées + badge flottant */}
          <ScrollReveal>
            <div className="relative mx-auto w-full max-w-sm">
              <div aria-hidden="true" className="dots absolute -left-8 -top-8 h-28 w-28 text-rose-deep/60" />
              <div aria-hidden="true" className="dots absolute -bottom-8 right-6 h-24 w-32 text-plum/50" />
              <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 rounded-[2rem] border-2 border-plum" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-petal shadow-2xl shadow-plum/20">
                <Image src={about.photo} alt={about.photoAlt} fill sizes="(min-width: 1024px) 24rem, 90vw" className="object-cover" />
              </div>
              <div className="float-y absolute -bottom-6 -right-4 rounded-2xl bg-plum px-5 py-4 text-blush shadow-xl sm:-right-8">
                <p className="font-display text-4xl font-semibold leading-none text-gold">{about.badge.value}</p>
                <p className="mt-1 text-xs font-medium uppercase tracking-widest text-blush/80">{about.badge.label}</p>
              </div>
            </div>
          </ScrollReveal>

          {/* Récit */}
          <ScrollReveal delay={0.1}>
            <p className="mb-2 font-script text-3xl font-bold leading-none text-rose-deep sm:text-4xl">{about.eyebrow}</p>
            <h2 id="apropos-title" className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
              {about.title}
            </h2>
            <div className="mt-8 space-y-5 text-base leading-relaxed text-plum/80 sm:text-lg">
              {/* Lettrine sur le premier paragraphe */}
              <p className="first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:font-semibold first-letter:leading-[0.85] first-letter:text-rose-deep">
                {first}
              </p>
              {rest.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            {/* Suite du récit, repliée (HTML natif, accessible) */}
            <details className="group mt-5">
              <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-full border border-rose-deep/40 px-5 py-2 text-sm font-semibold text-rose-deep transition-colors hover:bg-rose-deep hover:text-white [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">{about.moreLabel}</span>
                <span className="hidden group-open:inline">{about.lessLabel}</span>
                <span aria-hidden="true" className="transition-transform duration-300 group-open:rotate-180">↓</span>
              </summary>
              <div className="mt-5 space-y-5 text-base leading-relaxed text-plum/80 sm:text-lg">
                {about.more.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </details>

            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-plum/70">
              <span className="font-semibold uppercase tracking-widest text-plum/60">{about.languagesLabel}</span>
              {about.languages.map((l, i) => (
                <span key={l}>
                  {l}
                  {i < about.languages.length - 1 && <span aria-hidden="true" className="ml-3 text-gold">·</span>}
                </span>
              ))}
            </p>

            {cv && (
              <Link href={cv} className="btn btn-primary mt-8 shadow-lg shadow-rose-deep/30">
                {about.cvLabel} <span aria-hidden="true">→</span>
              </Link>
            )}
          </ScrollReveal>
        </div>

        {/* Vision + mission */}
        <div className="mt-20 grid gap-6 sm:mt-28 lg:grid-cols-[1.1fr_0.9fr]">
          <ScrollReveal className="h-full">
            <section aria-labelledby="vision-title" className="relative h-full overflow-hidden rounded-[2rem] bg-plum p-8 text-blush shadow-xl sm:p-10">
              <span aria-hidden="true" className="pointer-events-none absolute -right-4 -top-8 font-display text-[12rem] leading-none text-gold/10">“</span>
              <h3 id="vision-title" className="relative flex items-center gap-3 font-display text-2xl font-semibold text-gold sm:text-3xl">
                <span aria-hidden="true" className="h-px w-8 bg-gold" />
                {about.visionTitle}
              </h3>
              <p className="relative mt-5 font-display text-xl leading-relaxed text-blush/95 sm:text-2xl">{about.vision}</p>
            </section>
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="h-full">
            <section aria-labelledby="mission-title" className="h-full rounded-[2rem] border border-rose-soft/50 bg-blush p-8 shadow-lg shadow-rose-deep/5 sm:p-10">
              <h3 id="mission-title" className="flex items-center gap-3 font-display text-2xl font-semibold sm:text-3xl">
                <span aria-hidden="true" className="h-px w-8 bg-gold" />
                {about.missionTitle}
              </h3>
              <ol className="mt-6 space-y-4">
                {about.mission.map((mi, i) => (
                  <li key={mi} className="flex gap-4">
                    <span className="font-display text-lg font-semibold tabular-nums text-rose-deep">{String(i + 1).padStart(2, "0")}</span>
                    <span className="leading-relaxed text-plum/85">{mi}</span>
                  </li>
                ))}
              </ol>
            </section>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
