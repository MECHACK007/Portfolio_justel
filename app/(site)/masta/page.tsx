import type { Metadata } from "next";
import Image from "next/image";
import data from "@/data/masta.json";
import PageHeader from "@/components/PageHeader";
import ScrollReveal from "@/components/ScrollReveal";
import ReasonLink from "@/components/ReasonLink";

export const metadata: Metadata = {
  title: "MASTA — Connecter la terre au marché",
  description: "MASTA : infrastructure numérique agricole qui connecte producteurs, acheteurs et transporteurs. Lauréat JIBC 2026, parcours Station F.",
  alternates: { canonical: "/masta" },
};

const green = "#1f6b3a";
const card = "rounded-[1.75rem] bg-white p-7 shadow-md shadow-rose-deep/10 ring-1 ring-plum/10 sm:p-9";
const h2 = "font-display text-2xl font-extrabold sm:text-4xl";

function Head({ num, title, lead }: { num: string; title: string; lead: string }) {
  return (
    <ScrollReveal className="mb-6">
      <p className="font-display text-sm font-extrabold uppercase tracking-[0.25em]" style={{ color: green }}>
        {num} | {title}
      </p>
      <h2 className={`${h2} mt-2 text-plum`}>{lead}</h2>
    </ScrollReveal>
  );
}

/** Page dédiée MASTA (Corporate Profile 2026), ouverte depuis la fiche de « Toutes les réalisations ». */
export default function MastaPage() {
  const { challenge: c, solution: s, app, model: m, roadmap: r, reach } = data;
  return (
    <main id="main">
      <PageHeader eyebrow={data.eyebrow} title={data.title} intro={data.tagline} back="← Toutes les réalisations" backHref="/realisations" />

      <div className="mx-auto max-w-6xl space-y-14 px-5 pb-20 sm:space-y-20 sm:px-8 sm:pb-28">
        {/* Présentation */}
        <ScrollReveal className="grid items-center gap-8 overflow-hidden rounded-[2rem] p-6 text-white sm:p-10 lg:grid-cols-[1.2fr_1fr] bg-[#0d3b24]">
          <div>
            <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">{data.tagline}</h2>
            <div className="mt-4 space-y-4 text-lg leading-relaxed text-white/85">
              {data.intro.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
            <ul className="mt-6 flex flex-wrap gap-2">
              {data.badges.map((b) => (
                <li key={b} className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold ring-1 ring-white/20">
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <Image src={data.posters[0][0]} alt={data.posters[0][1]} width={1000} height={1500} priority sizes="(min-width: 1024px) 28rem, 90vw" className="mx-auto h-auto w-full max-w-sm rounded-2xl shadow-2xl" />
        </ScrollReveal>

        {/* 01 Le défi */}
        <section aria-label={c.title}>
          <Head num={c.num} title={c.title} lead={c.lead} />
          <ScrollReveal>
            <p className="mb-6 max-w-4xl text-lg leading-relaxed text-plum/80">{c.text}</p>
          </ScrollReveal>
          <ul className="grid gap-4 sm:grid-cols-2">
            {c.items.map(([t, d], i) => (
              <li key={t}>
                <ScrollReveal delay={i * 0.05} className={`${card} h-full !p-6`}>
                  <h3 className="font-display text-xl font-extrabold" style={{ color: "#d9541e" }}>{t}</h3>
                  <p className="mt-2 leading-relaxed text-plum/80">{d}</p>
                </ScrollReveal>
              </li>
            ))}
          </ul>
          <ScrollReveal>
            <blockquote className="mt-8 border-l-4 pl-5 font-display text-xl font-semibold italic leading-relaxed sm:text-2xl" style={{ borderColor: green }}>
              « {c.quote} »
            </blockquote>
          </ScrollReveal>
        </section>

        {/* 02 La solution */}
        <section aria-label={s.title}>
          <Head num={s.num} title={s.title} lead={s.lead} />
          <ScrollReveal>
            <p className="mb-6 max-w-4xl text-lg leading-relaxed text-plum/80">{s.text}</p>
          </ScrollReveal>
          <ul className="grid gap-4 sm:grid-cols-2">
            {s.modules.map(([t, d], i) => (
              <li key={t}>
                <ScrollReveal delay={i * 0.05} className="h-full rounded-[1.5rem] bg-[#e8782c] p-6 text-white sm:p-7">
                  <h3 className="font-display text-xl font-extrabold">{t}</h3>
                  <p className="mt-2 leading-relaxed text-white/95">{d}</p>
                </ScrollReveal>
              </li>
            ))}
          </ul>
          <ScrollReveal>
            <ol className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-2 rounded-2xl border-2 bg-white px-5 py-4 text-sm font-extrabold uppercase tracking-wider" style={{ borderColor: green, color: green }}>
              {s.chain.map((t, i) => (
                <li key={t} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden="true">→</span>}
                  {t}
                </li>
              ))}
            </ol>
          </ScrollReveal>
        </section>

        {/* L'application */}
        <section aria-label={app.title} className="rounded-[2rem] bg-petal p-6 sm:p-10">
          <ScrollReveal>
            <h2 className={`${h2} text-plum`}>{app.title}</h2>
            <p className="mt-3 max-w-3xl text-lg leading-relaxed text-plum/80">{app.text}</p>
          </ScrollReveal>
          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {app.screens.map(([src, alt], i) => (
              <li key={src}>
                <ScrollReveal delay={i * 0.06}>
                  <Image src={src} alt={alt} width={700} height={1360} sizes="(min-width: 1024px) 16rem, 45vw" className="h-auto w-full rounded-2xl shadow-lg" />
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </section>

        {/* 03 Modèle */}
        <section aria-label={m.title}>
          <Head num={m.num} title={m.title} lead={m.lead} />
          <ScrollReveal>
            <dl className="grid overflow-hidden rounded-[1.5rem] text-center text-white sm:grid-cols-3" style={{ background: "#5fa83a" }}>
              {m.figures.map(([v, l]) => (
                <div key={l} className="p-6 sm:border-r sm:border-white/30 sm:last:border-r-0">
                  <dd className="font-display text-4xl font-extrabold sm:text-5xl">{v}</dd>
                  <dt className="mt-2 text-sm font-bold leading-snug sm:text-base">{l}</dt>
                </div>
              ))}
            </dl>
          </ScrollReveal>
          <ScrollReveal className={`${card} mt-6`}>
            <h3 className="font-display text-2xl font-extrabold" style={{ color: "#2b4fa3" }}>{m.valueTitle}</h3>
            <dl className="mt-4 divide-y divide-plum/10">
              {m.value.map(([t, d]) => (
                <div key={t} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-6">
                  <dt className="font-display text-lg font-extrabold">{t}</dt>
                  <dd className="leading-relaxed text-plum/80">{d}</dd>
                </div>
              ))}
            </dl>
          </ScrollReveal>
          <ScrollReveal>
            <p className="mt-6 max-w-4xl text-lg leading-relaxed text-plum/85">{m.market}</p>
          </ScrollReveal>
        </section>

        {/* 04 Feuille de route */}
        <section aria-label={r.title}>
          <Head num={r.num} title={r.title} lead={r.lead} />
          <ol className="space-y-3">
            {r.steps.map(([t, d], i) => (
              <li key={t}>
                <ScrollReveal delay={i * 0.06} className="grid gap-2 overflow-hidden rounded-[1.5rem] bg-white shadow-md shadow-rose-deep/10 ring-1 ring-plum/10 sm:grid-cols-[15rem_1fr]">
                  <h3 className="p-5 font-display text-xl font-extrabold sm:p-6" style={{ background: "#e3f4e1", color: green }}>
                    {i + 1}. {t}
                  </h3>
                  <p className="p-5 leading-relaxed text-plum/80 sm:p-6">{d}</p>
                </ScrollReveal>
              </li>
            ))}
          </ol>
          <ScrollReveal className="mt-6">
            <p className="mb-2 font-display text-lg font-extrabold" style={{ color: green }}>{r.prioritiesTitle}</p>
            <ul className="flex flex-wrap gap-2">
              {r.priorities.map((p) => (
                <li key={p} className="rounded-full bg-plum px-4 py-2 text-xs font-bold uppercase tracking-wider text-blush">
                  {p}
                </li>
              ))}
            </ul>
            <p className="mt-4 font-display text-lg font-extrabold" style={{ color: green }}>{r.zones}</p>
          </ScrollReveal>
        </section>

        {/* 05 Rayonnement */}
        <section aria-label={reach.title}>
          <Head num={reach.num} title={reach.title} lead={reach.lead} />
          <ScrollReveal className="rounded-[2rem] bg-[#0d3b24] p-7 text-white sm:p-10">
            <p className="text-lg leading-relaxed text-white/90">{reach.text}</p>
            <h3 className="mt-7 font-display text-xl font-extrabold text-[#9be15d]">{reach.seekTitle}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {reach.seek.map((t) => (
                <li key={t} className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold ring-1 ring-white/20">
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-8 font-display text-xl font-semibold italic leading-relaxed sm:text-2xl">« {reach.closing} »</p>
          </ScrollReveal>
        </section>

        {/* Affiches */}
        <section aria-label="Affiches MASTA">
          <ScrollReveal>
            <h2 className={`${h2} text-plum`}>Les affiches</h2>
          </ScrollReveal>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {data.posters.map(([src, alt], i) => (
              <li key={src}>
                <ScrollReveal delay={i * 0.06}>
                  <Image src={src} alt={alt} width={1000} height={1500} sizes="(min-width: 640px) 30vw, 90vw" className="h-auto w-full rounded-2xl shadow-lg" />
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex justify-center">
          <ReasonLink reason="Collaboration / Communication">Travaillons ensemble</ReasonLink>
        </div>
      </div>
    </main>
  );
}
