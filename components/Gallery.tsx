import dynamic from "next/dynamic";
import data from "@/data/gallery.json";
import Section from "./Section";

// Galerie + lightbox chargées à part (sous la ligne de flottaison)
const GalleryGrid = dynamic(() => import("./GalleryGrid"));

export default function Gallery() {
  return (
    <Section id="galerie" eyebrow={data.eyebrow} title={data.title}>
      <GalleryGrid items={data.items} />
    </Section>
  );
}
