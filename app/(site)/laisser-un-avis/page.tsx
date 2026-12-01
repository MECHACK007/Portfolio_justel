import type { Metadata } from "next";
import Link from "next/link";
import testimonials from "@/data/testimonials.json";
import PageHeader from "@/components/PageHeader";
import ReviewForm from "@/components/ReviewForm";
import ScrollReveal from "@/components/ScrollReveal";
import { ArrowRight, Check } from "@/components/icons";

export const metadata: Metadata = {
  title: "Laisser un avis — Do-Justel PIANDA",
  description: "Partagez votre expérience : conférence, formation ou collaboration avec Do-Justel PIANDA.",
  alternates: { canonical: "/laisser-un-avis" },
};

/** Page « Laisser un avis » : uniquement le formulaire (la liste des avis est sur /avis). */
export default function LaisserUnAvisPage() {
  const { page } = testimonials;
  return (
    <main id="main">
      <PageHeader eyebrow="Votre avis compte" title={page.title} intro={page.intro} back={page.back} backHref="/#temoignages" />

      <section aria-label={page.title} className="mx-auto grid max-w-6xl items-start gap-10 px-5 pb-20 sm:px-8 sm:pb-28 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-14">
        <ScrollReveal>
          <ReviewForm consentLabel={page.consent} moderation={page.moderation} success={page.success} seeAllLabel={page.seeAll} />
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <aside className="rounded-3xl bg-petal/60 p-6 ring-1 ring-rose-soft/40 sm:p-8 lg:sticky lg:top-28">
            <h2 className="font-display text-2xl font-extrabold">{page.asideTitle}</h2>
            <ul className="mt-5 grid gap-4">
              {page.points.map((p) => (
                <li key={p} className="flex items-start gap-3 leading-relaxed text-plum/80">
                  <span aria-hidden="true" className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-rose-deep text-white">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <Link href="/avis" className="mt-7 inline-flex items-center gap-2 font-semibold text-rose-deep hover:underline">
              {page.seeAll} <ArrowRight className="h-4 w-4" />
            </Link>
          </aside>
        </ScrollReveal>
      </section>
    </main>
  );
}
