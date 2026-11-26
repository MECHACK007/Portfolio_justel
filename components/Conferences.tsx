import Link from "next/link";
import data from "@/data/conferences.json";
import Counter from "./Counter";
import ReasonLink from "./ReasonLink";
import ScrollReveal from "./ScrollReveal";
import GeoExplorer from "./GeoExplorer";

type Evt = { year: string; name: string; city: string; country: string; role: string };

/**
 * Conférences & formations — version COURTE pour l'accueil : chiffres, carte et 3 repères
 * (dernières interventions s'il y en a, sinon thèmes de conférence), puis un lien vers la page complète.
 */
export default function Conferences() {
  const { teaser } = data;
  const events = data.events as Evt[];
  const items =
    events.length > 0
      ? events.slice(0, teaser.eventsCount).map((e) => ({ lead: e.year, title: e.name, sub: `${e.city}, ${e.country} · ${e.role}` }))
      : data.themes.slice(0, teaser.eventsCount).map((t, i) => ({ lead: String(i + 1).padStart(2, "0"), title: t.title, sub: t.text }));

  return (
    <section id="conferences" aria-labelledby="conferences-title" className="scroll-mt-20 bg-gradient-to-b from-blush via-petal/50 to-blush py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ScrollReveal className="mb-10 max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-rose-deep sm:text-sm">{data.eyebrow}</p>
          <h2 id="conferences-title" className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            {teaser.title}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-plum/75">{teaser.intro}</p>
        </ScrollReveal>

        <div className="grid items-stretch gap-6 lg:grid-cols-[1.25fr_1fr]">
          {/* Carte + compteurs */}
          <ScrollReveal>
            <div className="h-full rounded-[2rem] bg-blush p-4 shadow-lg shadow-rose-deep/5 ring-1 ring-rose-soft/40 sm:p-6">
              <GeoExplorer />
              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-rose-soft/40 pt-4 text-center">
                {data.stats.map((s) => (
                  <div key={s.label}>
                    <dd className="font-display text-2xl font-semibold text-rose-deep sm:text-3xl">
                      <Counter value={s.value} suffix={s.suffix} />
                    </dd>
                    <dt className="text-[0.65rem] font-semibold uppercase tracking-widest text-plum/70 sm:text-xs">{s.label}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </ScrollReveal>

          {/* Repères */}
          <ScrollReveal delay={0.1} className="flex flex-col">
            <ol className="flex flex-1 flex-col gap-3">
              {items.map((it) => (
                <li key={it.title} className="flex flex-1 items-center gap-4 rounded-3xl bg-blush p-5 ring-1 ring-rose-soft/40">
                  <p className="font-display text-3xl font-semibold text-rose-deep">{it.lead}</p>
                  <div>
                    <h3 className="font-semibold leading-snug">{it.title}</h3>
                    <p className="text-sm text-plum/70">{it.sub}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href={teaser.cta.href} className="btn btn-primary shadow-lg shadow-rose-deep/30">
                {teaser.cta.label} <span aria-hidden="true">→</span>
              </Link>
              <ReasonLink reason={data.invite.reason} className="btn btn-ghost">
                {data.invite.label}
              </ReasonLink>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
