import dynamic from "next/dynamic";
import Link from "next/link";
import { getTestimonials } from "@/server/services/content";
import Section from "./Section";

// Chargé à part : le JS du carrousel ne pèse pas sur le premier affichage
const TestimonialsCarousel = dynamic(() => import("./TestimonialsCarousel"));

export default async function Testimonials() {
  const data = await getTestimonials();
  return (
    <Section id="temoignages" eyebrow={data.eyebrow} title={data.title} className="bg-petal/50">
      <TestimonialsCarousel items={data.items} />
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/laisser-un-avis" className="btn btn-primary shadow-lg shadow-rose-deep/30">
          <span aria-hidden="true">★</span> {data.cta.leave}
        </Link>
        <Link href="/avis" className="btn btn-ghost">
          {data.cta.all} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </Section>
  );
}
