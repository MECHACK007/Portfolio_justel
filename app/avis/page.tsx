import type { Metadata } from "next";
import testimonials from "@/data/testimonials.json";
import PageHeader from "@/components/PageHeader";
import ReviewForm from "@/components/ReviewForm";
import ScrollReveal from "@/components/ScrollReveal";
import Stars from "@/components/Stars";
import { getReviewStore } from "@/lib/reviews/store";

export const metadata: Metadata = {
  title: "Laisser un avis — Do-Justel PIANDA",
  description: "Partagez votre expérience : conférence, formation ou collaboration avec Do-Justel PIANDA.",
  alternates: { canonical: "/avis" },
};

// Régénère la liste d'avis toutes les 60 s (utile dès qu'une base de données sera branchée)
export const revalidate = 60;

export default async function AvisPage() {
  const { page } = testimonials;
  const reviews = await getReviewStore().listApproved();

  return (
    <main id="main">
      <PageHeader eyebrow={testimonials.eyebrow} title={page.title} intro={page.intro} back={page.back} />

      <section aria-label={page.title} className="mx-auto grid max-w-7xl gap-12 px-5 pb-20 sm:px-8 sm:pb-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <ScrollReveal>
          <ReviewForm consentLabel={page.consent} moderation={page.moderation} success={page.success} />
        </ScrollReveal>

        <div id="liste" className="scroll-mt-28">
          <h2 className="mb-6 font-display text-3xl font-semibold">{page.listTitle}</h2>
          {reviews.length === 0 ? (
            <p className="rounded-3xl bg-petal/50 p-6 text-plum/80">{page.emptyList}</p>
          ) : (
            <ul className="grid gap-4">
              {reviews.map((r, i) => (
                <li key={r.id}>
                  <ScrollReveal delay={Math.min(i, 4) * 0.05}>
                    <figure className="rounded-3xl border border-rose-soft/40 bg-blush p-6 shadow-sm">
                      <Stars value={r.rating} className="text-xl" />
                      <blockquote className="mt-3 leading-relaxed">« {r.message} »</blockquote>
                      <figcaption className="mt-4 flex items-center gap-3 text-sm">
                        <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-petal font-bold text-rose-deep">{r.name.charAt(0)}</span>
                        <span>
                          <span className="block font-semibold">{r.name}</span>
                          {r.role && <span className="text-plum/70">{r.role}</span>}
                        </span>
                      </figcaption>
                    </figure>
                  </ScrollReveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
