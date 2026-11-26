import dynamic from "next/dynamic";
import data from "@/data/testimonials.json";
import Section from "./Section";

// Chargé à part : le JS du carrousel ne pèse pas sur le premier affichage
const TestimonialsCarousel = dynamic(() => import("./TestimonialsCarousel"));

export default function Testimonials() {
  return (
    <Section id="temoignages" eyebrow={data.eyebrow} title={data.title} className="bg-gradient-to-b from-blush to-petal/50">
      <TestimonialsCarousel items={data.items} />
    </Section>
  );
}
