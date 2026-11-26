import data from "@/data/conferences.json";
import Counter from "./Counter";
import ReasonLink from "./ReasonLink";
import ScrollReveal from "./ScrollReveal";
import WorldMap from "./WorldMap";

/** Conférences internationales : chiffres, carte, scènes, thèmes, bandeau et appels à l'action. */
export default function Conferences() {
  const logos = [...data.logos, ...data.logos];

  return (
    <section id="conferences" aria-labelledby="conferences-title" className="scroll-mt-20 bg-gradient-to-b from-blush via-petal/50 to-blush py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ScrollReveal className="mb-12 max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-rose-deep sm:text-sm">{data.eyebrow}</p>
          <h2 id="conferences-title" className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            {data.title}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-plum/75">{data.intro}</p>
        </ScrollReveal>

        {/* Compteurs */}
        <dl className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {data.stats.map((s, i) => (
            <ScrollReveal key={s.label} delay={i * 0.08}>
              <div className="rounded-3xl bg-blush p-7 text-center shadow-lg shadow-rose-deep/5 ring-1 ring-rose-soft/40">
                <dd className="font-display text-5xl font-semibold text-rose-deep">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
                <dt className="mt-2 text-sm font-medium uppercase tracking-widest text-plum/75">{s.label}</dt>
              </div>
            </ScrollReveal>
          ))}
        </dl>

        {/* Carte */}
        <ScrollReveal className="mt-14">
          <div className="rounded-[2rem] bg-blush p-4 shadow-lg shadow-rose-deep/5 ring-1 ring-rose-soft/40 sm:p-8">
            <WorldMap
              visited={data.countries.map((c) => c.code)}
              label={`Carte des pays visités : ${data.countries.map((c) => c.name).join(", ")}`}
            />
            <ul className="mt-6 flex flex-wrap justify-center gap-2">
              {data.countries.map((c) => (
                <li key={c.code} className="rounded-full bg-petal px-3 py-1 text-xs font-medium">
                  {c.name}
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>

        {/* Scènes */}
        <h3 className="mb-8 mt-20 font-display text-2xl font-semibold sm:text-3xl">{data.eventsTitle}</h3>
        <ol className="grid gap-5 md:grid-cols-2">
          {data.events.map((e, i) => (
            <li key={e.name + e.year}>
              <ScrollReveal delay={(i % 2) * 0.08}>
                <article className="flex h-full gap-5 rounded-3xl bg-blush p-6 ring-1 ring-rose-soft/40 transition-transform duration-300 hover:-translate-y-1">
                  <p className="font-display text-3xl font-semibold text-rose-deep">{e.year}</p>
                  <div>
                    <h4 className="font-semibold">{e.name}</h4>
                    <p className="text-sm text-plum/70">
                      {e.city}, {e.country} · <span className="font-medium text-plum">{e.role}</span>
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-plum/80">{e.theme}</p>
                  </div>
                </article>
              </ScrollReveal>
            </li>
          ))}
        </ol>

        {/* Thèmes */}
        <h3 className="mb-8 mt-20 font-display text-2xl font-semibold sm:text-3xl">{data.themesTitle}</h3>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.themes.map((t, i) => (
            <li key={t.title}>
              <ScrollReveal delay={(i % 3) * 0.08} className="h-full">
                <div className="h-full rounded-3xl border border-rose-soft/50 bg-gradient-to-br from-blush to-petal/60 p-6">
                  <span aria-hidden="true" className="mb-3 block h-px w-8 bg-gold" />
                  <h4 className="font-display text-xl font-semibold">{t.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-plum/80">{t.text}</p>
                </div>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>

      {/* Bandeau défilant d'événements (le doublon est masqué aux lecteurs d'écran) */}
      <div className="marquee mt-20 overflow-hidden border-y border-rose-soft/40 py-6" aria-label="Événements et organisateurs">
        <ul className="marquee-track gap-12 pr-12">
          {logos.map((l, i) => (
            <li
              key={i}
              aria-hidden={i >= data.logos.length}
              className="whitespace-nowrap font-display text-2xl italic text-plum/60"
            >
              {l.name}
            </li>
          ))}
        </ul>
      </div>

      {/* Appels à l'action */}
      <div className="mx-auto mt-14 flex max-w-7xl flex-col gap-3 px-5 sm:flex-row sm:justify-center sm:px-8">
        <ReasonLink reason={data.invite.reason}>{data.invite.label}</ReasonLink>
        <a href={data.mediaKit.href} download className="btn btn-ghost">
          {data.mediaKit.label}
        </a>
      </div>
    </section>
  );
}
