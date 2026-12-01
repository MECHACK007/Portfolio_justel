import type { Metadata } from "next";
import data from "@/data/conferences.json";
import { links } from "@/shared/profile";
import PageHeader from "@/components/PageHeader";
import ConferencesFull from "@/components/ConferencesFull";
import Albums from "@/components/Albums";
import Formations from "@/components/Formations";
import ReasonLink from "@/components/ReasonLink";

export const metadata: Metadata = {
  title: "Conférences et formations — Do-Justel PIANDA",
  description: "Interventions, conférences internationales et formations de Do-Justel PIANDA : programmes, publics, formats et contact.",
  alternates: { canonical: "/conferences-formations" },
};

export default function ConferencesFormationsPage() {
  const { page } = data;
  return (
    <main id="main">
      <PageHeader eyebrow="Do-Justel PIANDA" title={page.title} intro={page.intro} back={page.back} backHref="/#conferences" tabs={page.tabs} />
      <ConferencesFull />
      <Albums />
      <Formations />

      <section aria-label="Contact" className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] bg-plum px-6 py-14 text-center text-blush sm:px-16">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-rose-deep/30 blur-3xl" />
          <h2 className="relative font-display text-3xl font-semibold sm:text-5xl">{page.footerTitle}</h2>
          <p className="relative mt-4 text-blush/80">{page.footerText}</p>
          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Écrire sur WhatsApp <span aria-hidden="true">↗</span>
            </a>
            <ReasonLink reason="Invitation conférence" className="btn bg-blush text-plum hover:bg-petal">
              Envoyer un message
            </ReasonLink>
          </div>
        </div>
      </section>
    </main>
  );
}
