import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import data from "@/data/expertise.json";
import { getSectionItems } from "@/server/services/sections";

type Item = (typeof data.items)[number];
const getItems = () => getSectionItems<Item>("expertise");
import PageHeader from "@/components/PageHeader";
import ScrollReveal from "@/components/ScrollReveal";
import ReasonLink from "@/components/ReasonLink";
import { ArrowRight, Check } from "@/components/icons";

type Params = { slug: string };

export async function generateStaticParams() {
  return (await getItems()).map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const item = (await getItems()).find((i) => i.slug === slug);
  if (!item) return {};
  return {
    title: `${item.title} — Do-Justel PIANDA`,
    description: item.lead,
    alternates: { canonical: `/expertise/${item.slug}` },
  };
}

export default async function ExpertisePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const items = await getItems();
  const index = items.findIndex((i) => i.slug === slug);
  if (index < 0) notFound();
  const item = items[index];
  const others = items.filter((i) => i.slug !== slug);
  const { page } = data;

  return (
    <main id="main">
      <PageHeader eyebrow={page.eyebrow} title={item.title} intro={item.lead} back={page.back} backHref="/#expertise" />

      <section aria-label={item.title} className="px-5 pb-16 sm:px-8 sm:pb-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <ScrollReveal>
            <p className="font-display text-sm font-extrabold tracking-widest text-rose-deep">
              {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </p>
            <div className="mt-5 space-y-5 text-lg leading-relaxed text-plum/80">
              {item.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <div className="rounded-[2rem] bg-plum p-7 text-blush shadow-2xl shadow-plum/25 sm:p-10">
              <h2 className="font-script !normal-case text-3xl font-bold !tracking-normal text-gold sm:text-4xl">{page.pointsTitle}</h2>
              <ul className="mt-5 space-y-4">
                {item.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-3">
                    <span aria-hidden="true" className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-rose-deep text-white">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="leading-snug">{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section aria-label="Contact" className="px-5 pb-16 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-7xl rounded-[2.5rem] bg-white p-8 text-center shadow-[0_18px_60px_-20px_rgba(27,21,32,0.25)] sm:p-14">
          <h2 className="font-display text-3xl sm:text-5xl">{page.ctaTitle}</h2>
          <p className="mx-auto mt-4 max-w-xl text-plum/70">{page.ctaText}</p>
          <ReasonLink reason="Collaboration / Communication" className="btn btn-primary mt-8 !px-8 !py-4">
            {page.cta} <ArrowRight className="h-4 w-4" />
          </ReasonLink>
        </div>
      </section>

      <section aria-labelledby="more-title" className="px-5 pb-24 sm:px-8 sm:pb-32">
        <div className="mx-auto max-w-7xl">
          <h2 id="more-title" className="font-script !normal-case text-3xl font-bold !tracking-normal text-rose-deep sm:text-4xl">
            {page.moreTitle}
          </h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/expertise/${o.slug}`}
                  className="inline-block rounded-full border border-plum/20 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors hover:border-rose-deep hover:bg-rose-deep hover:text-white"
                >
                  {o.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
