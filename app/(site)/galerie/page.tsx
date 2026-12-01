import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { getGallery } from "@/server/services/content";
import PageHeader from "@/components/PageHeader";
import ReasonLink from "@/components/ReasonLink";

const MediaGallery = dynamic(() => import("@/components/MediaGallery"));

export const metadata: Metadata = {
  title: "Galerie photos et vidéos — Do-Justel PIANDA",
  description: "Photos et vidéos des conférences, formations et rencontres de Do-Justel PIANDA.",
  alternates: { canonical: "/galerie" },
};

export default async function GaleriePage() {
  const data = await getGallery();
  return (
    <main id="main">
      <PageHeader
        eyebrow={data.eyebrow}
        title="Photos & vidéos"
        intro="Conférences, formations, coulisses : quelques instants du parcours."
        back="← Retour à l'accueil"
        backHref="/#galerie"
      />
      <section aria-label="Galerie" className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-28">
        <MediaGallery photos={data.photos} videos={data.videos} categories={data.categories} layout="full" />
        <div className="mt-14 flex justify-center">
          <ReasonLink reason="Collaboration / Communication">Travaillons ensemble</ReasonLink>
        </div>
      </section>
    </main>
  );
}
