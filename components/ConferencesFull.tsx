import data from "@/data/conferences.json";
import { getConferenceEvents } from "@/server/services/content";
import { getSectionItems } from "@/server/services/sections";
import Counter from "./Counter";
import ReasonLink from "./ReasonLink";
import ComingSoonButton from "./ComingSoonButton";
import ScrollReveal from "./ScrollReveal";
import GeoExplorer from "./GeoExplorer";

type Evt = { year: string; name: string; city: string; country: string; role: string; attendees: string; theme: string; summary: string };

/** Conférences — version COMPLÈTE (page dédiée) : chiffres, carte, toutes les interventions, thèmes, bandeau, invitation. */
export default async function ConferencesFull() {
  const [themes, institutions] = await Promise.all([
    getSectionItems<(typeof data.themes)[number]>("themes"),
    getSectionItems<(typeof data.logos)[number]>("institutions"),
  ]);
  const logos = [...institutions, ...institutions];
  const events = (await getConferenceEvents()) as Evt[];
  return (
    <section id="conferences" aria-labelledby="conf-title" className="scroll-mt-24 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ScrollReveal className="mb-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-rose-deep sm:text-sm">{data.eyebrow}</p>
          <h2 id="conf-title" className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{data.title}</h2>
          <p className="mt-4 max-w-2xl text-lg text-plum/75">{data.intro}</p>
        </ScrollReveal>

        <dl className="grid gap-5 sm:grid-cols-3">
          {data.stats.map((s, i) => (
            <ScrollReveal key={s.label} delay={i * 0.08}>
              <div className="rounded-3xl bg-rose-deep p-7 text-center text-white shadow-lg shadow-rose-deep/20">
                <dd className="font-display text-5xl font-semibold">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
                <dt className="mt-2 text-xs font-semibold uppercase tracking-widest text-white/90">{s.label}</dt>
              </div>
            </ScrollReveal>
          ))}
        </dl>

        <ScrollReveal className="mt-10">
          <div className="rounded-[2rem] bg-blush p-4 shadow-lg shadow-rose-deep/5 ring-1 ring-rose-soft/40 sm:p-8">
            <GeoExplorer />
          </div>
        </ScrollReveal>

        {events.length > 0 ? (
          <>
            <h3 className="mb-6 mt-16 font-display text-2xl font-semibold sm:text-3xl">{data.eventsTitle}</h3>
        <ol className="grid gap-5 md:grid-cols-2">
          {events.map((e, i) => (
            <li key={e.name + e.year}>
              <ScrollReveal delay={(i % 2) * 0.08} className="h-full">
                <article className="flex h-full flex-col rounded-3xl bg-blush p-6 ring-1 ring-rose-soft/40 transition-transform duration-300 hover:-translate-y-1">
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-display text-4xl font-semibold text-rose-deep">{e.year}</p>
                    <span className="rounded-full bg-petal px-3 py-1 text-xs font-semibold">{e.role}</span>
                  </div>
                  <h4 className="mt-3 text-lg font-semibold">{e.name}</h4>
                  <p className="text-sm text-plum/70">{e.city}, {e.country}{e.attendees ? ` · ${e.attendees}` : ""}</p>
                  <p className="mt-3 text-sm font-semibold text-rose-deep">{e.theme}</p>
                  <p className="mt-2 text-sm leading-relaxed text-plum/80">{e.summary}</p>
                </article>
              </ScrollReveal>
            </li>
          ))}
        </ol>
          </>
        ) : (
          <>
            <h3 className="mb-4 mt-16 font-display text-2xl font-semibold sm:text-3xl">{data.eventsTitle}</h3>
            <p className="max-w-2xl rounded-3xl bg-petal/50 p-6 text-plum/80 ring-1 ring-rose-soft/40">{data.eventsEmpty}</p>
          </>
        )}

        <h3 className="mb-6 mt-16 font-display text-2xl font-semibold sm:text-3xl">{data.themesTitle}</h3>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((t, i) => (
            <li key={t.title}>
              <ScrollReveal delay={(i % 3) * 0.08} className="h-full">
                <div className="h-full rounded-3xl border border-rose-soft/50 bg-white p-6">
                  <span aria-hidden="true" className="mb-3 block h-px w-8 bg-gold" />
                  <h4 className="font-display text-xl font-semibold">{t.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-plum/80">{t.text}</p>
                </div>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>

      <div className="marquee mt-16 overflow-hidden border-y border-rose-soft/40 py-6" aria-label={data.logosTitle}>
        <ul className="marquee-track gap-12 pr-12">
          {logos.map((l, i) => (
            <li key={i} aria-hidden={i >= institutions.length} className="whitespace-nowrap font-display text-2xl italic text-plum/60">{l.name}</li>
          ))}
        </ul>
      </div>

      <div className="mx-auto mt-12 flex max-w-7xl flex-col gap-3 px-5 sm:flex-row sm:justify-center sm:px-8">
        <ReasonLink reason={data.invite.reason}>{data.invite.label}</ReasonLink>
        <ComingSoonButton
          available={data.mediaKit.available}
          href={data.mediaKit.href}
          title={data.mediaKit.soonTitle}
          message={data.mediaKit.soonText}
          className="btn btn-ghost"
        >
          {data.mediaKit.label}
        </ComingSoonButton>
      </div>
    </section>
  );
}
