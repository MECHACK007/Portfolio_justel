import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import data from "@/data/initiatives.json";
import universesData from "@/data/universes.json";
import { getSectionItems } from "@/server/services/sections";
import PageHeader from "@/components/PageHeader";
import ScrollReveal from "@/components/ScrollReveal";
import SiteLink from "@/components/SiteLink";
import ReasonLink from "@/components/ReasonLink";

export const metadata: Metadata = {
  title: data.meta.title,
  description: data.meta.description,
  alternates: { canonical: "/realisations" },
};

type Org = {
  id: string;
  name: string;
  role?: string;
  hook?: string;
  logo?: string;
  url?: string;
  moreHref?: string;
  tags?: string[];
  stats?: { value: string; label: string }[];
};

/** Thèmes alternés : clair / sombre, comme les panneaux de l'accueil. */
const themes = [
  { card: "bg-white text-plum", role: "text-rose-deep", num: "text-rose-deep", muted: "text-plum/75", rule: "border-plum/10", stat: "text-rose-deep", statLabel: "text-plum/65", tag: "bg-petal text-plum", mark: "bg-plum text-blush", ghost: "border-plum text-plum hover:bg-plum hover:text-blush" },
  { card: "bg-plum text-blush", role: "text-gold", num: "text-blush", muted: "text-blush/80", rule: "border-white/15", stat: "text-gold", statLabel: "text-blush/70", tag: "bg-white/10 text-blush", mark: "bg-blush text-plum", ghost: "border-blush text-blush hover:bg-blush hover:text-plum" },
];

/** Page « Toutes les réalisations » : les univers de l'accueil, puis les autres initiatives. */
export default async function RealisationsPage() {
  const [universes, initiatives] = await Promise.all([getSectionItems<Org>("universes"), getSectionItems<Org>("initiatives")]);
  const items = [...universes, ...initiatives];

  return (
    <main id="main">
      <PageHeader eyebrow={data.eyebrow} title={data.title} intro={data.intro} back={data.back} backHref="/#univers" />

      <section aria-label={data.title} className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 sm:pb-28">
        <ol className="flex flex-col gap-6 sm:gap-8">
          {items.map((u, i) => {
            const t = themes[i % themes.length];
            return (
              <li key={u.id || u.name} id={u.id} className="scroll-mt-28">
                <ScrollReveal className="h-full">
                  <article
                    aria-labelledby={`org-${i}`}
                    className={`relative grid gap-8 overflow-hidden rounded-[2rem] p-7 shadow-[0_18px_50px_-18px_rgba(27,21,32,0.25)] sm:p-10 lg:grid-cols-[1.35fr_1fr] lg:gap-12 ${t.card}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -right-3 -top-8 font-display text-[10rem] font-semibold leading-none opacity-[0.07] ${t.num}`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <div className="relative">
                      <div className="flex items-center gap-4">
                        {u.logo ? (
                          <Image src={u.logo} alt={`Logo ${u.name}`} width={160} height={96} className="h-20 w-32 shrink-0 rounded-2xl bg-white object-contain p-1.5 shadow-md ring-1 ring-black/5" />
                        ) : (
                          <span aria-hidden="true" className={`grid h-20 w-20 place-items-center rounded-2xl font-display text-3xl font-semibold shadow-md ${t.mark}`}>
                            {u.name.charAt(0)}
                          </span>
                        )}
                        {u.role && <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${t.role}`}>{u.role}</p>}
                      </div>
                      <h2 id={`org-${i}`} className="mt-6 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                        {u.name}
                      </h2>
                      {u.hook && <p className={`mt-3 text-base leading-relaxed ${t.muted}`}>{u.hook}</p>}
                      {!!u.tags?.length && (
                        <ul className="mt-6 flex flex-wrap gap-2" aria-label={`Activités de ${u.name}`}>
                          {u.tags.map((tag, k) => (
                            <li key={`${tag}-${k}`} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${t.tag}`}>
                              {tag}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="relative flex flex-col justify-end">
                      {!!u.stats?.length && (
                        <dl className={`mb-6 grid grid-cols-2 gap-4 border-t pt-5 ${t.rule}`}>
                          {u.stats.map((s) => (
                            <div key={s.label}>
                              <dd className={`font-display text-3xl font-semibold ${t.stat}`}>{s.value}</dd>
                              <dt className={`text-xs ${t.statLabel}`}>{s.label}</dt>
                            </div>
                          ))}
                        </dl>
                      )}
                      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                        {u.moreHref && (
                          <Link href={u.moreHref} className="btn btn-primary group w-full sm:w-auto" aria-label={`${universesData.more} sur ${u.name}`}>
                            {universesData.more}
                            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                          </Link>
                        )}
                        <SiteLink
                          href={u.url}
                          name={u.name}
                          className={`btn group w-full sm:w-auto ${u.moreHref ? `border-[1.5px] ${t.ghost}` : "btn-primary"}`}
                        >
                          {universesData.cta}
                          <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
                        </SiteLink>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              </li>
            );
          })}
        </ol>

        <div className="mt-14 flex justify-center">
          <ReasonLink reason="Partenariat association">Construire un projet ensemble</ReasonLink>
        </div>
      </section>
    </main>
  );
}
