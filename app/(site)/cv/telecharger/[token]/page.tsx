import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { checkCvToken } from "@/server/services/cv-requests";

// Lien personnel : jamais indexé, jamais mis en cache, pas de référent transmis.
export const metadata: Metadata = { title: "Télécharger le CV", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

export default async function CvDownloadPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const valid = await checkCvToken(token);
  return (
    <main id="main">
      <PageHeader
        eyebrow="Curriculum vitae"
        title={valid ? "Votre CV est prêt" : "Lien indisponible"}
        intro={
          valid
            ? "Ce lien est personnel et ne fonctionne qu'une seule fois. Cliquez pour lancer le téléchargement."
            : "Ce lien est invalide, a expiré, a déjà été utilisé ou a été révoqué. Vous pouvez refaire une demande."
        }
        back="← Retour à l'accueil"
        backHref="/#apropos"
      />
      <section className="mx-auto max-w-3xl px-5 pb-24 sm:px-8">
        {valid ? (
          <form method="post" action="/api/cv/download">
            <input type="hidden" name="token" value={token} />
            <button type="submit" className="btn btn-primary">
              Télécharger le CV <span aria-hidden="true">↓</span>
            </button>
          </form>
        ) : (
          <a href="/demande-cv" className="btn btn-primary">
            Refaire une demande
          </a>
        )}
      </section>
    </main>
  );
}
