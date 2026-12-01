import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import CvRequestForm from "@/components/CvRequestForm";

export const metadata: Metadata = {
  title: "Demander le CV — Do-Justel PIANDA",
  description: "Demande d'accès au CV de Do-Justel PIANDA : lien de téléchargement personnel envoyé après validation.",
  alternates: { canonical: "/demande-cv" },
};

export default function DemandeCvPage() {
  return (
    <main id="main">
      <PageHeader
        eyebrow="Curriculum vitae"
        title="Demander le CV"
        intro="Le CV n'est pas en accès libre. Indiquez qui vous êtes et pourquoi : après validation, vous recevez par email un lien personnel, valable quelques jours et utilisable une seule fois."
        back="← Retour à l'accueil"
        backHref="/#apropos"
      />
      <section aria-label="Formulaire de demande" className="mx-auto max-w-3xl px-5 pb-20 sm:px-8 sm:pb-28">
        <CvRequestForm />
      </section>
    </main>
  );
}
