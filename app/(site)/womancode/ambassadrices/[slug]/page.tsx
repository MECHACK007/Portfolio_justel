import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import data from "@/data/ambassadrices.json";
import ReasonLink from "@/components/ReasonLink";
import ScrollReveal from "@/components/ScrollReveal";
import { ArrowRight, Check } from "@/components/icons";
import { getSectionItems } from "@/server/services/sections";
import { initials, isLink, type Ambassadrice } from "@/shared/ambassadrices";
import { siteUrl } from "@/shared/profile";

type Params = { slug: string };
const getItems = () => getSectionItems<Ambassadrice>("ambassadrices");

export async function generateStaticParams() {
  return (await getItems()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const a = (await getItems()).find((x) => x.slug === slug);
  if (!a) return {};
  return {
    title: `${a.name} — ${a.role} | WomanCode`,
    description: (a.bio[0] ?? a.role).slice(0, 200),
    alternates: { canonical: `/womancode/ambassadrices/${a.slug}` },
    openGraph: a.photo?.startsWith("/") ? { images: [`${siteUrl}${a.photo}`] } : undefined,
  };
}

export default async function AmbassadricePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const items = await getItems();
  const a = items.find((x) => x.slug === slug);
  if (!a) notFound();
  const others = items.filter((x) => x.slug !== slug);
  const { page } = data;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: a.name,
    jobTitle: a.role,
    description: a.bio[0],
    ...(a.location ? { homeLocation: { "@type": "Place", name: a.location } } : {}),
    affiliation: { "@type": "Organization", name: "WomanCode" },
    url: `${siteUrl}/womancode/ambassadrices/${a.slug}`,
    ...(a.photo ? { image: `${siteUrl}${a.photo}` } : {}),
  };

  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero : portrait + identité */}
      <header className="relative overflow-hidden px-5 pb-12 pt-28 sm:px-8 sm:pb-20 sm:pt-36">
        <div aria-hidden="true" className="dots pointer-events-none absolute right-[5%] top-28 h-32 w-44 text-plum/35" />
        <div className="relative mx-auto max-w-7xl">
          <ScrollReveal>
            <Link href={page.backHref} className="text-sm font-semibold text-rose-deep hover:underline">
              {page.back}
            </Link>
          </ScrollReveal>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <ScrollReveal>
              <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[2.5rem] bg-plum shadow-2xl shadow-plum/30 lg:max-w-none">
                {a.photo ? (
                  <Image
                    src={a.photo}
                    alt={`Portrait de ${a.name}`}
                    fill
                    priority
                    sizes="(min-width: 1024px) 480px, 90vw"
                    className="object-cover"
                    style={{ objectPosition: a.pos || "50% 25%" }}
                  />
                ) : (
                  <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-gradient-to-br from-rose-deep to-plum font-display text-8xl font-extrabold text-white/90">
                    {initials(a.name)}
                  </span>
                )}
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#1b1520]/45 to-transparent" />
                <span className="absolute bottom-5 left-5 rounded-full bg-white/95 px-4 py-2 text-xs font-extrabold uppercase tracking-widest text-rose-deep shadow-lg">
                  {page.eyebrow}
                </span>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <p className="font-script text-3xl font-bold leading-none text-rose-deep sm:text-4xl">{a.role}</p>
              <h1 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[1.02] tracking-tight sm:text-6xl">{a.name}</h1>
              {a.activity && <p className="mt-4 text-lg font-semibold text-plum/80">{a.activity}</p>}
              {a.location && (
                <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-sm ring-1 ring-plum/10">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 text-rose-deep" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
                    <circle cx="12" cy="9.5" r="2.5" />
                  </svg>
                  {a.location}
                </p>
              )}
              {a.quote && (
                <blockquote className="relative mt-8 rounded-3xl bg-plum p-7 text-blush shadow-xl shadow-plum/25 sm:p-9">
                  <span aria-hidden="true" className="absolute -top-5 left-6 font-display text-7xl leading-none text-gold">“</span>
                  <p className="font-display text-xl font-bold leading-snug sm:text-2xl">{a.quote}</p>
                  <footer className="mt-4 text-sm font-semibold text-gold">— {a.name}</footer>
                </blockquote>
              )}
            </ScrollReveal>
          </div>
        </div>
      </header>

      {/* Histoire + initiatives */}
      <section aria-labelledby="amb-story" className="px-5 py-12 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <ScrollReveal>
            <h2 id="amb-story" className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {page.storyTitle}
            </h2>
            <div className="mt-6 space-y-5 text-lg leading-relaxed text-plum/80">
              {a.bio.map((p, i) => (
                <p key={i} className={i === 0 ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-6xl first-letter:font-extrabold first-letter:leading-[0.85] first-letter:text-rose-deep" : ""}>
                  {p}
                </p>
              ))}
            </div>
            {a.tags.length > 0 && (
              <div className="mt-10">
                <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-plum/55">{page.domainsTitle}</h3>
                <ul className="mt-4 flex flex-wrap gap-2.5">
                  {a.tags.map((t) => (
                    <li key={t} className="rounded-full border border-plum/15 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider shadow-sm">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="grid content-start gap-6">
            {a.ventures.length > 0 && (
              <div className="rounded-[2rem] bg-plum p-7 text-blush shadow-2xl shadow-plum/25 sm:p-9">
                <h2 className="font-script !normal-case text-3xl font-bold !tracking-normal text-gold sm:text-4xl">{page.venturesTitle}</h2>
                <ul className="mt-5 space-y-5">
                  {a.ventures.map(([n, d]) => (
                    <li key={n} className="flex items-start gap-3">
                      <span aria-hidden="true" className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-rose-deep text-white">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>
                        <span className="block font-bold leading-snug">{n}</span>
                        {d && <span className="mt-1 block text-sm leading-relaxed text-blush/75">{d}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {a.socials.length > 0 && (
              <div className="rounded-[2rem] bg-white p-7 shadow-[0_18px_60px_-24px_rgba(27,21,32,0.3)] ring-1 ring-plum/5 sm:p-9">
                <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-plum/55">{page.socialsTitle}</h2>
                <ul className="mt-4 grid gap-3">
                  {a.socials.map(([label, v]) => (
                    <li key={label + v}>
                      {isLink(v) ? (
                        <a
                          href={v}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center justify-between gap-3 rounded-2xl bg-blush/60 px-5 py-3.5 font-semibold transition-colors hover:bg-rose-deep hover:text-white"
                        >
                          {label}
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </a>
                      ) : (
                        <p className="flex items-center justify-between gap-3 rounded-2xl bg-blush/60 px-5 py-3.5">
                          <span className="font-semibold">{label}</span>
                          <span className="text-sm text-plum/70">{v}</span>
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </ScrollReveal>
        </div>
      </section>

      {/* Autres ambassadrices */}
      {others.length > 0 && (
        <section aria-labelledby="amb-more" className="px-5 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-7xl">
            <h2 id="amb-more" className="font-script !normal-case text-3xl font-bold !tracking-normal text-rose-deep sm:text-4xl">
              {page.moreTitle}
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link
                    href={`/womancode/ambassadrices/${o.slug}`}
                    className="group flex items-center gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-plum/10 transition-all hover:-translate-y-0.5 hover:ring-rose-deep/40"
                  >
                    <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-plum">
                      {o.photo ? (
                        <Image src={o.photo} alt="" fill sizes="80px" className="object-cover" style={{ objectPosition: o.pos || "50% 25%" }} />
                      ) : (
                        <span aria-hidden="true" className="grid h-full place-items-center font-display text-2xl font-extrabold text-white">{initials(o.name)}</span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg font-extrabold leading-tight group-hover:text-rose-deep">{o.name}</span>
                      <span className="mt-0.5 block text-sm text-plum/65">{o.role}</span>
                    </span>
                    <ArrowRight className="h-5 w-5 shrink-0 text-rose-deep transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Appel à l'action */}
      <section aria-label="Contact" className="px-5 pb-24 pt-8 sm:px-8 sm:pb-32">
        <div className="mx-auto max-w-7xl rounded-[2.5rem] bg-white p-8 text-center shadow-[0_18px_60px_-20px_rgba(27,21,32,0.25)] sm:p-14">
          <h2 className="font-display text-3xl sm:text-5xl">{page.ctaTitle}</h2>
          <p className="mx-auto mt-4 max-w-xl text-plum/70">{page.ctaText}</p>
          <ReasonLink reason={page.reason} className="btn btn-primary mt-8 !px-8 !py-4">
            {page.cta} <ArrowRight className="h-4 w-4" />
          </ReasonLink>
        </div>
      </section>
    </main>
  );
}
