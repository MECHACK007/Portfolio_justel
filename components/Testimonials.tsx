import dynamic from "next/dynamic";
import Link from "next/link";
import data from "@/data/testimonials.json";
import Section from "./Section";

// Chargé à part : le JS du carrousel ne pèse pas sur le premier affichage
const TestimonialsCarousel = dynamic(() => import("./TestimonialsCarousel"));

export default function Testimonials() {
  return (
    <Section id="temoignages" eyebrow={data.eyebrow} title={data.title} className="bg-gradient-to-b from-blush to-petal/50">
      <TestimonialsCarousel items={data.items} />
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/avis" className="btn btn-primary shadow-lg shadow-rose-deep/30">
          <span aria-hidden="true">★</span> {data.cta.leave}
        </Link>
        <Link href="/avis#liste" className="btn btn-ghost">
          {data.cta.all} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </Section>
  );
}
