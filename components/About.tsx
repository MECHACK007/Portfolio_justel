import Image from "next/image";
import { profile } from "@/lib/profile";
import ScrollReveal from "./ScrollReveal";
import WordReveal from "./WordReveal";

/** À propos : court récit + citation signature en grand (révélée mot par mot au scroll). */
export default function About() {
  const { about, quote } = profile;
  return (
    <section id="apropos" aria-labelledby="apropos-title" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <ScrollReveal>
            <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[2rem] bg-petal shadow-xl shadow-rose-deep/10">
              <Image
                src={about.photo}
                alt={about.photoAlt}
                fill
                sizes="(min-width: 1024px) 24rem, 90vw"
                className="object-cover"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-rose-deep sm:text-sm">{about.eyebrow}</p>
            <h2 id="apropos-title" className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
              {about.title}
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-plum/80 sm:text-lg">
              {about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </ScrollReveal>
        </div>

        <figure className="mx-auto mt-20 max-w-5xl text-center sm:mt-28">
          <span aria-hidden="true" className="font-display text-7xl leading-none text-gold">“</span>
          <blockquote>
            <WordReveal text={quote} className="font-display text-3xl font-medium leading-snug sm:text-5xl lg:text-6xl" />
          </blockquote>
          <figcaption className="mt-6 text-sm font-semibold uppercase tracking-[0.25em] text-plum/60">{profile.name}</figcaption>
        </figure>
      </div>
    </section>
  );
}
