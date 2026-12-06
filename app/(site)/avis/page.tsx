import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import testimonials from "@/data/testimonials.json";
import PageHeader from "@/components/PageHeader";
import ScrollReveal from "@/components/ScrollReveal";
import Stars from "@/components/Stars";
import { ArrowRight } from "@/components/icons";
import { getReviewStore } from "@/server/services/reviews/store";

export const metadata: Metadata = {
  title: "Avis et témoignages — Do-Justel PIANDA",
  description: "Ce que disent les personnes qui ont assisté à une conférence, suivi une formation ou travaillé avec Do-Justel PIANDA.",
  alternates: { canonical: "/avis" },
};

// Régénère la liste toutes les 60 s (et à chaque modification depuis l'admin)
export const revalidate = 60;

/** Page « Voir tous les avis » : uniquement la liste (le formulaire est sur /laisser-un-avis). */
export default async function AvisPage() {
  const { list } = testimonials;
  const reviews = await getReviewStore().listApproved();
  const average = reviews.length ? reviews.reduce((t, r) => t + r.rating, 0) / reviews.length : 0;

  return (
    <main id="main">
      <PageHeader eyebrow={list.eyebrow} title={list.title} intro={list.intro} back={list.back} backHref="/#temoignages" />

      <section aria-label={list.title} className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 sm:pb-28">
        {/* Bandeau : note moyenne + accès au formulaire */}
        <div className="mb-10 flex flex-col items-start justify-between gap-5 rounded-3xl bg-plum p-6 text-blush sm:flex-row sm:items-center sm:p-8">
          {reviews.length > 0 ? (
            <div className="flex items-center gap-5">
              <p className="font-display text-5xl font-extrabold leading-none text-white">{average.toFixed(1).replace(".", ",")}</p>
              <div>
                <Stars value={average} className="text-2xl" />
                <p className="mt-1 text-sm text-blush/70">sur {reviews.length} avis</p>
              </div>
            </div>
          ) : (
            <p className="font-display text-2xl font-extrabold">{list.empty}</p>
          )}
          <Link href="/laisser-un-avis" className="btn btn-primary shrink-0 shadow-lg shadow-black/20">
            <span aria-hidden="true">★</span> {list.leave}
          </Link>
        </div>

        {reviews.length > 0 && (
          <ul className="grid gap-5 md:grid-cols-2">
            {reviews.map((r, i) => (
              <li key={r.id}>
                <ScrollReveal delay={Math.min(i, 4) * 0.05} className="h-full">
                  <figure className="flex h-full flex-col rounded-3xl border border-rose-soft/40 bg-white p-6 shadow-sm">
                    <Stars value={r.rating} className="text-xl" />
                    <blockquote className="mt-3 flex-1 leading-relaxed">« {r.message} »</blockquote>
                    <figcaption className="mt-5 flex items-center gap-3 border-t border-rose-soft/30 pt-4 text-sm">
                      {r.photo ? (
                        <Image src={r.photo} alt={`Portrait de ${r.name}`} width={96} height={96} className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-rose-soft/60" />
                      ) : (
                        <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full bg-petal font-bold text-rose-deep">
                          {r.name.charAt(0)}
                        </span>
                      )}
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

        {reviews.length > 0 && (
          <div className="mt-12 text-center">
            <Link href="/laisser-un-avis" className="btn btn-ghost">
              Vous aussi, partagez votre expérience <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
