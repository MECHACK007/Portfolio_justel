import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import data from "@/data/techmakers.json";
import ScrollReveal from "@/components/ScrollReveal";
import ReasonLink from "@/components/ReasonLink";

export const metadata: Metadata = {
  title: "Ambassadrice Google Women Techmakers — Do-Justel PIANDA",
  description: "Do-Justel PIANDA, Ambassadrice Google Women Techmakers pour Brazzaville : « Dare to be », oser être, oser créer, oser inspirer.",
  alternates: { canonical: "/women-techmakers" },
};

/** Les quatre couleurs de Google, reprises en touches d'accent. */
const G = ["bg-[#4285f4]", "bg-[#ea4335]", "bg-[#fbbc04]", "bg-[#34a853]"] as const;
const GT = ["text-[#4285f4]", "text-[#ea4335]", "text-[#d99a00]", "text-[#34a853]"] as const;
const GB = ["border-[#4285f4]", "border-[#ea4335]", "border-[#fbbc04]", "border-[#34a853]"] as const;

function Dots({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`flex gap-1.5 ${className}`}>
      {G.map((c) => (
        <span key={c} className={`h-2.5 w-2.5 rounded-full ${c}`} />
      ))}
    </span>
  );
}

/** Page détaillée de l'Ambassadrice Google Women Techmakers (texte du Word), ouverte depuis le bouton de l'accueil. */
export default function WomenTechmakersPage() {
  const m = data.more;
  const facts: [string, string][] = [
    ["2023", "Candidature retenue par la communauté Google"],
    ["1 000+", "Ambassadrices Women Techmakers dans le monde"],
    ["1 / trimestre", "Au moins une activité de leadership dans sa communauté"],
  ];
  return (
    <main id="main">
      {/* Héro */}
      <header className="relative overflow-hidden bg-plum pb-20 pt-32 text-blush sm:pb-28 sm:pt-40">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#4285f4]/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-32 h-80 w-80 rounded-full bg-[#ea4335]/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#fbbc04]/15 blur-3xl" />
        <div aria-hidden="true" className="dots pointer-events-none absolute right-[6%] top-28 h-32 w-44 text-white/20" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.3fr_1fr]">
          <ScrollReveal>
            <Link href="/#techmakers" className="block text-sm font-semibold text-gold hover:underline">
              ← Retour à l&apos;accueil
            </Link>
            <Dots className="mt-8" />
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.3em] text-blush/70 sm:text-sm">{data.eyebrow}</p>
            <h1 className="mt-4 font-display text-5xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
              Dare <span className="text-[#fbbc04]">to</span> be
            </h1>
            <p className="mt-6 max-w-xl font-script text-3xl leading-tight text-rose-soft sm:text-4xl">Oser être, oser créer, oser inspirer.</p>
            <p className="mt-8 inline-flex items-center rounded-full bg-white/10 px-5 py-2 text-sm font-bold uppercase tracking-[0.15em] ring-1 ring-white/20">
              Ambassadrice Google Women Techmakers · Brazzaville
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="mx-auto">
            <div className="relative grid h-56 w-56 place-items-center rounded-full bg-white shadow-2xl shadow-black/40 ring-8 ring-white/10 sm:h-72 sm:w-72">
              <span aria-hidden="true" className="absolute -inset-3 rounded-full border-2 border-dashed border-[#fbbc04]/60" />
              <Image src="/images/partenaires/google-wtm.png" alt="Logo Google Women Techmakers" width={163} height={138} priority className="h-auto w-32 sm:w-40" />
            </div>
          </ScrollReveal>
        </div>
      </header>

      {/* Chiffres */}
      <div className="relative z-10 mx-auto -mt-10 max-w-6xl px-5 sm:-mt-12 sm:px-8">
        <ScrollReveal>
          <dl className="grid overflow-hidden rounded-[1.75rem] bg-white shadow-xl shadow-plum/15 ring-1 ring-plum/10 sm:grid-cols-3">
            {facts.map(([v, l], i) => (
              <div key={l} className="relative p-6 text-center sm:p-8">
                <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1.5 ${G[i]}`} />
                <dd className="font-display text-4xl font-extrabold text-plum sm:text-5xl">{v}</dd>
                <dt className="mt-2 text-sm font-semibold leading-snug text-plum/70">{l}</dt>
              </div>
            ))}
          </dl>
        </ScrollReveal>
      </div>

      <div className="mx-auto max-w-5xl space-y-16 px-5 py-16 sm:space-y-24 sm:px-8 sm:py-24">
        {/* Mon histoire */}
        <ScrollReveal className="grid gap-6 lg:grid-cols-[auto_1fr] lg:gap-10">
          <p aria-hidden="true" className="font-display text-7xl font-extrabold leading-none text-[#4285f4]/30 sm:text-8xl">2023</p>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-rose-deep">Mon histoire</p>
            <p className="mt-3 text-xl leading-relaxed text-plum sm:text-2xl sm:leading-relaxed">{m.intro}</p>
          </div>
        </ScrollReveal>

        {/* C'est quoi */}
        <ScrollReveal className="relative overflow-hidden rounded-[2rem] bg-white p-7 shadow-lg shadow-rose-deep/10 ring-1 ring-plum/10 sm:p-12">
          <Dots className="mb-4" />
          <h2 className="font-display text-3xl font-extrabold text-plum sm:text-4xl">{m.whatTitle}</h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-plum/80">{m.what}</p>
        </ScrollReveal>

        {/* Ce que je fais */}
        <section aria-labelledby="wtm-do">
          <ScrollReveal className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-rose-deep">Sur le terrain</p>
            <h2 id="wtm-do" className="mt-2 font-display text-3xl font-extrabold text-plum sm:text-5xl">{m.doTitle}</h2>
          </ScrollReveal>
          <ul className="grid gap-4 sm:grid-cols-2">
            {m.do.map((t, i) => (
              <li key={t}>
                <ScrollReveal delay={i * 0.06} className={`h-full rounded-[1.5rem] border-l-[6px] bg-white p-6 shadow-md shadow-rose-deep/10 ring-1 ring-plum/10 sm:p-7 ${GB[i % 4]}`}>
                  <span className={`font-display text-4xl font-extrabold ${GT[i % 4]}`} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="mt-2 text-lg font-medium leading-relaxed text-plum">{t}</p>
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </section>

        {/* Pourquoi */}
        <ScrollReveal className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-plum via-plum to-[#3a1550] p-8 text-blush sm:p-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#fbbc04]/20 blur-3xl" />
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">{m.whyTitle}</p>
          <p className="relative mt-4 font-display text-2xl font-semibold leading-snug sm:text-3xl sm:leading-snug">{m.why}</p>
        </ScrollReveal>

        {/* Citation */}
        <ScrollReveal className="text-center">
          <Dots className="mx-auto mb-6 justify-center" />
          <blockquote className="mx-auto max-w-3xl font-display text-2xl font-semibold italic leading-relaxed text-plum sm:text-3xl sm:leading-relaxed">
            « {m.quote} »
          </blockquote>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.25em] text-rose-deep">Do-Justel PIANDA</p>
        </ScrollReveal>

        {/* Signature + actions */}
        <ScrollReveal className="rounded-[2rem] bg-petal p-7 text-center sm:p-10">
          <p className="font-display text-xl font-extrabold text-plum sm:text-2xl">Ambassadrice Google Women Techmakers · Congo</p>
          <p className="mt-1 text-plum/70">Présidente de WomanCode · CEO de Lamuka · Académie Digitale · Cofondatrice de MASTA</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <ReasonLink reason="Collaboration / Communication">Travaillons ensemble</ReasonLink>
            <a href={data.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-rose-deep underline underline-offset-4 hover:text-plum">
              Le programme sur le site de Google ↗
            </a>
          </div>
        </ScrollReveal>
      </div>
    </main>
  );
}
