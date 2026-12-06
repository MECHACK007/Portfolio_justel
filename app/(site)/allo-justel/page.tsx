import type { Metadata } from "next";
import Link from "next/link";
import data from "@/data/allo-justel.json";
import ScrollReveal from "@/components/ScrollReveal";
import ReasonLink from "@/components/ReasonLink";

export const metadata: Metadata = {
  title: "ALLO JUSTEL — Votre trajet quotidien, notre engagement",
  description: "ALLO JUSTEL : un concept de mobilité urbaine en voitures particulières pour les élèves, les étudiants et les professionnels, avec réservation et abonnement flexibles.",
  alternates: { canonical: "/allo-justel" },
};


/** Icônes simples (trait) pour les trois services. */
const icons = [
  <svg key="s" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9l9-5 9 5-9 5-9-5z" /><path d="M7 11.5V16c0 1.2 2.2 3 5 3s5-1.8 5-3v-4.5" /></svg>,
  <svg key="u" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H4z" /><path d="M2 19h20M9 9h6" /></svg>,
  <svg key="p" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18" /></svg>,
];

/** Page dédiée ALLO JUSTEL (texte du Word), ouverte depuis la fiche de « Toutes les réalisations ». */
export default function AlloJustelPage() {
  return (
    <main id="main">
      {/* Héro */}
      <header className="relative overflow-hidden bg-plum pb-24 pt-32 text-blush sm:pb-32 sm:pt-40">
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 top-16 h-72 w-72 rounded-full bg-[#ffc83d]/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-40 h-80 w-80 rounded-full bg-rose-deep/30 blur-3xl" />
        <div aria-hidden="true" className="dots pointer-events-none absolute right-[6%] top-28 h-32 w-44 text-white/20" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <ScrollReveal>
            <Link href="/realisations" className="block text-sm font-semibold text-gold hover:underline">
              ← Toutes les réalisations
            </Link>
            <p className="mt-8 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] ring-1 ring-white/20">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#ffc83d]" />
              {data.eyebrow}
            </p>
            <h1 className="mt-5 font-display text-6xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-8xl lg:text-9xl">
              Allo <span className="text-[#ffc83d]">Justel</span>
            </h1>
            <p className="mt-6 max-w-2xl font-script text-3xl leading-tight text-rose-soft sm:text-5xl">{data.tagline}</p>
            <p className="mt-8 inline-block rounded-full bg-[#ffc83d] px-5 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-plum sm:text-sm">{data.status}</p>
          </ScrollReveal>
        </div>

        {/* Route en pointillés */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-8 bg-black/40">
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-[3px] border-dashed border-[#ffc83d]/80" />
        </div>
      </header>

      {/* Itinéraire : domicile → école / université / travail */}
      <div className="mx-auto -mt-0 max-w-5xl px-5 pt-14 sm:px-8 sm:pt-20">
        <ScrollReveal>
          <ol className="mx-auto grid max-w-md grid-cols-2 gap-3 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-3 sm:gap-y-2">
            {[
              ["Domicile"],
              ["École"],
              ["Université"],
              ["Travail"],
            ].map(([t], i) => (
              <li key={t} className="flex items-center sm:gap-3">
                {i > 0 && <span aria-hidden="true" className="hidden text-rose-deep sm:inline">→</span>}
                <span className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-extrabold uppercase tracking-[0.1em] text-plum shadow-md shadow-rose-deep/10 ring-1 ring-plum/10 sm:w-auto sm:rounded-full sm:py-2 sm:text-base">
                  <span aria-hidden="true" className="grid h-6 w-6 place-items-center rounded-full bg-[#ffc83d] text-xs">{i + 1}</span>
                  {t}
                </span>
              </li>
            ))}
          </ol>
        </ScrollReveal>
      </div>

      <div className="mx-auto max-w-5xl space-y-16 px-5 py-14 sm:space-y-24 sm:px-8 sm:py-20">
        {/* Concept */}
        <ScrollReveal className="grid gap-8 lg:grid-cols-[auto_1fr] lg:gap-12">
          <p className="font-display text-sm font-extrabold uppercase tracking-[0.25em] text-rose-deep lg:w-40 lg:pt-3">{data.conceptTitle}</p>
          <div className="space-y-5 text-xl leading-relaxed text-plum sm:text-2xl sm:leading-relaxed">
            {data.concept.map((t, i) => (
              <p key={t} className={i === 0 ? "font-semibold" : "text-plum/80"}>
                {t}
              </p>
            ))}
          </div>
        </ScrollReveal>

        {/* Services */}
        <section aria-labelledby="aj-services">
          <ScrollReveal className="mb-8">
            <h2 id="aj-services" className="font-display text-3xl font-extrabold text-plum sm:text-5xl">{data.servicesTitle}</h2>
          </ScrollReveal>
          <ul className="grid gap-4 sm:grid-cols-3">
            {data.services.map(([t, d], i) => (
              <li key={t}>
                <ScrollReveal delay={i * 0.07} className="group h-full rounded-[1.75rem] bg-white p-7 shadow-md shadow-rose-deep/10 ring-1 ring-plum/10 transition-transform duration-300 hover:-translate-y-1.5">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#ffc83d] text-plum">{icons[i]}</span>
                  <h3 className="mt-5 font-display text-xl font-extrabold">{t}</h3>
                  <p className="mt-2 leading-relaxed text-plum/75">{d}</p>
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </section>

        {/* Proposition de valeur */}
        <ScrollReveal className="relative overflow-hidden rounded-[2rem] bg-white p-8 shadow-lg shadow-rose-deep/10 ring-1 ring-plum/10 sm:p-12">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-2 bg-[#ffc83d]" />
          <h2 className="font-display text-3xl font-extrabold text-plum sm:text-4xl">{data.valueTitle}</h2>
          <div className="mt-4 space-y-4 text-lg leading-relaxed text-plum/80">
            {data.value.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </ScrollReveal>

        {/* Formules */}
        <section aria-labelledby="aj-plans" className="rounded-[2rem] bg-plum p-7 text-blush sm:p-12">
          <ScrollReveal className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">Réservation & abonnement</p>
            <h2 id="aj-plans" className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">{data.plansTitle}</h2>
          </ScrollReveal>
          <ul className="grid gap-4 sm:grid-cols-3">
            {data.plans.map(([t, d], i) => (
              <li key={t}>
                <ScrollReveal delay={i * 0.07} className={`relative h-full overflow-hidden rounded-[1.5rem] p-6 sm:p-7 ${i === 2 ? "bg-[#ffc83d] text-plum" : "bg-white/10 ring-1 ring-white/15"}`}>
                  <p className={`font-display text-5xl font-extrabold ${i === 2 ? "text-plum/25" : "text-[#ffc83d]/40"}`} aria-hidden="true">
                    {["1 j", "7 j", "30 j"][i]}
                  </p>
                  <h3 className={`mt-3 font-display text-xl font-extrabold ${i === 2 ? "" : "text-gold"}`}>{t}</h3>
                  <p className={`mt-2 leading-relaxed ${i === 2 ? "text-plum/85" : "text-blush/85"}`}>{d}</p>
                </ScrollReveal>
              </li>
            ))}
          </ul>
          <ScrollReveal>
            <p className="mt-6 flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-4 font-semibold ring-1 ring-white/15">
              <span aria-hidden="true" className="text-xl text-gold">⇄</span>
              {data.plansNote}
            </p>
          </ScrollReveal>
        </section>

        {/* Avantages */}
        <section aria-labelledby="aj-perks">
          <ScrollReveal className="mb-8">
            <h2 id="aj-perks" className="font-display text-3xl font-extrabold text-plum sm:text-5xl">{data.perksTitle}</h2>
          </ScrollReveal>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.perks.map((t, i) => (
              <li key={t}>
                <ScrollReveal delay={i * 0.05} className="flex h-full items-center gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-plum/10">
                  <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#ffc83d] font-extrabold text-plum">✓</span>
                  <span className="text-lg font-semibold leading-snug text-plum">{t}</span>
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </section>

        {/* Vision */}
        <ScrollReveal className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-plum via-plum to-[#3a1550] p-8 text-center text-blush sm:p-14">
          <div aria-hidden="true" className="pointer-events-none absolute -left-12 -top-12 h-52 w-52 rounded-full bg-[#ffc83d]/20 blur-3xl" />
          <p className="relative text-xs font-bold uppercase tracking-[0.25em] text-gold">{data.visionTitle}</p>
          <p className="relative mx-auto mt-4 max-w-3xl font-display text-xl font-semibold leading-relaxed sm:text-3xl sm:leading-relaxed">{data.vision}</p>
          <p className="relative mt-8 font-script text-3xl text-rose-soft sm:text-4xl">« {data.slogan} »</p>
        </ScrollReveal>

        <div className="flex justify-center">
          <ReasonLink reason="Collaboration / Communication">Travaillons ensemble</ReasonLink>
        </div>
      </div>
    </main>
  );
}
