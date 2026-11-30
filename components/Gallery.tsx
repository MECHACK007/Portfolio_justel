import dynamic from "next/dynamic";
import Link from "next/link";
import { getGallery } from "@/server/services/content";
import Section from "./Section";

// Galerie + lightbox chargées à part (sous la ligne de flottaison)
const MediaGallery = dynamic(() => import("./MediaGallery"));

/** Galerie (accueil) : seulement 3 photos + bouton vers la page complète photos & vidéos. */
export default async function Gallery() {
  const data = await getGallery();
  return (
    <Section id="galerie" eyebrow={data.eyebrow} title={data.title}>
      <MediaGallery photos={data.photos.slice(0, 3)} layout="preview" />
      <div className="mt-10 flex justify-center">
        <Link href="/galerie" className="btn btn-primary shadow-lg shadow-rose-deep/30">
          {data.cta} <span aria-hidden="true">→</span>
        </Link>
      </div>
      <p className="mt-3 text-center text-sm text-plum/60">
        {data.photos.length} photos · {data.videos.length} vidéos
      </p>
    </Section>
  );
}
