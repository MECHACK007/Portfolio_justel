import Image from "next/image";
import { profile } from "@/lib/profile";
import { findCv } from "@/lib/cv";
import ScrollReveal from "./ScrollReveal";
import WordReveal from "./WordReveal";

/** À propos : récit (issu du CV), piliers, langues, CV à télécharger, prix & distinctions, puis citation signature. */
export default function About() {
  const { about, quote } = profile;
  const [first, ...rest] = about.paragraphs;
  const cv = findCv();

  return (
    <section id="apropos" aria-labelledby="apropos-title" className="relative scroll-mt-20 overflow-hidden py-20 sm:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-petal blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          {/* Photo : cartes inclinées empilées + badge flottant */}
          <ScrollReveal>
            <div className="relative mx-auto w-full max-w-sm">
              <div aria-hidden="true" className="absolute inset-0 rotate-6 rounded-[2rem] bg-rose-soft/60" />
              <div aria-hidden="true" className="absolute inset-0 -rotate-3 rounded-[2rem] bg-petal" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-petal shadow-2xl shadow-rose-deep/20 ring-1 ring-white/60">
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
            <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-rose-deep sm:text-sm">
              <span aria-hidden="true" className="h-px w-10 bg-gold" />
              {about.eyebrow}
            </p>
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

            <ul className="mt-8 flex flex-wrap gap-3" aria-label="Domaines d'expertise">
              {about.pillars.map((p) => (
                <li key={p} className="rounded-full border border-rose-soft bg-blush px-5 py-2 text-sm font-semibold text-plum shadow-sm">
                  <span aria-hidden="true" className="mr-2 text-gold">✦</span>
                  {p}
                </li>
              ))}
            </ul>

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
              <a
                href={cv}
                download="CV-Do-Justel-PIANDA.pdf"
                className="btn btn-primary mt-8 shadow-lg shadow-rose-deep/30"
              >
                {about.cvLabel} <span aria-hidden="true">↓</span>
              </a>
            )}
          </ScrollReveal>
        </div>

        {/* Prix & distinctions (CV) */}
        <div className="mt-20 sm:mt-28">
          <ScrollReveal>
            <h3 className="mb-6 flex items-center gap-3 font-display text-2xl font-semibold sm:text-3xl">
              <span aria-hidden="true" className="h-px w-10 bg-gold" />
              {about.distinctionsTitle}
            </h3>
          </ScrollReveal>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {about.distinctions.map((d, i) => (
              <li key={d.year + d.title}>
                <ScrollReveal delay={i * 0.06} className="h-full">
                  <article className="flex h-full flex-col rounded-2xl border border-rose-soft/50 bg-blush p-5 shadow-sm transition-transform duration-300 hover:-translate-y-1">
                    <p className="font-display text-3xl font-semibold text-rose-deep">{d.year}</p>
                    <p className="mt-2 text-sm font-semibold leading-snug">{d.title}</p>
                    {d.org && <p className="mt-auto pt-3 text-xs text-plum/65">{d.org}</p>}
                  </article>
                </ScrollReveal>
              </li>
            ))}
          </ol>
        </div>

        {/* Citation signature : carte dégradée avec guillemets filigranes */}
        <ScrollReveal className="mt-24 sm:mt-32">
          <figure className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-petal via-blush to-rose-soft/50 px-6 py-14 text-center shadow-xl shadow-rose-deep/10 sm:px-16 sm:py-20">
            <span aria-hidden="true" className="pointer-events-none absolute -left-2 -top-10 font-display text-[16rem] leading-none text-rose-deep/10 sm:text-[22rem]">“</span>
            <span aria-hidden="true" className="mx-auto mb-8 block h-px w-16 bg-gold" />
            <blockquote className="relative">
              <WordReveal text={quote} className="mx-auto max-w-4xl font-display text-3xl font-medium leading-snug sm:text-5xl lg:text-6xl" />
            </blockquote>
            <figcaption className="relative mt-8 text-sm font-semibold uppercase tracking-[0.25em] text-plum/70">— {profile.name}</figcaption>
          </figure>
        </ScrollReveal>
      </div>
    </section>
  );
}
