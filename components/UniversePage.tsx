import Image from "next/image";
import PageHeader from "./PageHeader";
import ScrollReveal from "./ScrollReveal";
import ReasonLink from "./ReasonLink";
import SiteLink from "./SiteLink";

export type UniverseData = {
  back: string;
  /** Retour à l'accueil, sur la section de cet univers (ex. « /#lamuka »). */
  backHref?: string;
  eyebrow: string;
  title: string;
  intro: string;
  photo: string;
  photoAlt: string;
  photoPos?: string;
  /** "contain" : logo affiché en entier sur fond blanc (au lieu d'une photo recadrée). */
  photoFit?: string;
  figures: string[][];
  aboutTitle: string;
  about: string[];
  missionTitle: string;
  mission: string[];
  doTitle: string;
  do: string[][];
  domainsTitle: string;
  domains: string[];
  ctaTitle: string;
  ctaText: string;
  ctaContact: string;
  ctaSite: string;
  siteUrl: string;
  reason: string;
};

/**
 * Page dédiée à un univers (WomanCode, Lamuka, Académie Digitale) : en-tête, photo + chiffres,
 * présentation + mission, activités, puis `children` (section propre à l'univers) et appel à l'action.
 */
export default function UniversePage({ data, children }: { data: UniverseData; children?: React.ReactNode }) {
  return (
    <main id="main">
      <PageHeader eyebrow={data.eyebrow} title={data.title} intro={data.intro} back={data.back} backHref={data.backHref} />

      <section aria-label={`${data.eyebrow} en chiffres`} className="px-5 pb-6 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <ScrollReveal>
            <div className={`relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-2xl ${data.photoFit === "contain" ? "bg-white" : "bg-plum"} shadow-plum/25 lg:aspect-auto lg:h-full lg:min-h-[26rem]`}>
              <Image
                src={data.photo}
                alt={data.photoAlt}
                fill
                priority
                sizes="(min-width: 1024px) 640px, 92vw"
                className={data.photoFit === "contain" ? "object-contain p-4 sm:p-8" : "object-cover"}
                style={{ objectPosition: data.photoPos ?? "50% 50%" }}
              />
            </div>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <dl className="grid h-full grid-cols-2 gap-4">
              {data.figures.map(([v, l], i) => (
                <div
                  key={l}
                  className={`flex flex-col justify-center rounded-[2rem] p-6 ${i % 3 === 0 ? "bg-plum text-blush" : "bg-white/50 ring-1 ring-plum/10"}`}
                >
                  <dd className={`font-display text-4xl font-extrabold sm:text-5xl ${i % 3 === 0 ? "text-gold" : "grad-text"}`}>{v}</dd>
                  <dt className={`mt-2 text-sm font-semibold ${i % 3 === 0 ? "text-blush/75" : "text-plum/70"}`}>{l}</dt>
                </div>
              ))}
            </dl>
          </ScrollReveal>
        </div>
      </section>

      <section aria-labelledby="u-about" className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:gap-16">
          <ScrollReveal>
            <h2 id="u-about" className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {data.aboutTitle}
            </h2>
            <div className="mt-6 space-y-5 text-lg leading-relaxed text-plum/80">
              {data.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <div className="rounded-[2rem] bg-plum p-7 text-blush shadow-xl sm:p-10">
              <h3 className="font-display text-2xl font-extrabold text-gold sm:text-3xl">{data.missionTitle}</h3>
              <ol className="mt-5 space-y-4">
                {data.mission.map((m, i) => (
                  <li key={m} className="flex gap-4">
                    <span className="font-display text-lg font-bold tabular-nums text-rose-soft">{String(i + 1).padStart(2, "0")}</span>
                    <span className="leading-relaxed text-blush/90">{m}</span>
                  </li>
                ))}
              </ol>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section aria-labelledby="u-do" className="px-5 pb-16 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-7xl">
          <ScrollReveal className="mb-10">
            <h2 id="u-do" className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              {data.doTitle}
            </h2>
          </ScrollReveal>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.do.map(([t, d], i) => (
              <li key={t}>
                <ScrollReveal delay={(i % 3) * 0.07} className="h-full">
                  <article className="group h-full rounded-3xl border border-rose-soft/50 bg-white/40 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-deep/15">
                    <span className="font-display text-4xl font-extrabold text-rose-deep/25 transition-colors group-hover:text-rose-deep">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-4 font-display text-xl font-extrabold">{t}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-plum/75">{d}</p>
                  </article>
                </ScrollReveal>
              </li>
            ))}
          </ul>

          <ScrollReveal className="mt-10">
            <p className="flex flex-wrap items-center gap-3 text-sm">
              <span className="font-semibold uppercase tracking-widest text-plum/60">{data.domainsTitle}</span>
              {data.domains.map((d) => (
                <span key={d} className="rounded-full border border-rose-soft bg-white/50 px-4 py-1.5 font-semibold">
                  {d}
                </span>
              ))}
            </p>
          </ScrollReveal>
        </div>
      </section>

      {children}

      <section aria-label="Contact" className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] bg-plum px-6 py-14 text-center text-blush sm:px-16">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-rose-deep/30 blur-3xl" />
          <h2 className="relative font-display text-3xl font-extrabold sm:text-5xl">{data.ctaTitle}</h2>
          <p className="relative mt-4 text-blush/80">{data.ctaText}</p>
          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ReasonLink reason={data.reason}>{data.ctaContact}</ReasonLink>
            <SiteLink href={data.siteUrl} name={data.eyebrow} className="btn bg-blush text-plum hover:bg-petal">
              {data.ctaSite} <span aria-hidden="true">↗</span>
            </SiteLink>
          </div>
        </div>
      </section>
    </main>
  );
}
