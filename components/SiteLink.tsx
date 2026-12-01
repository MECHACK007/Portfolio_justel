"use client";

import { useRef } from "react";
import { siteAvailable } from "@/shared/site-links";

/**
 * Lien vers le site externe d'une organisation. Si le site n'est pas encore en ligne
 * (adresse vide ou provisoire), un clic ouvre une fenêtre « Site non disponible » au lieu d'une page inexistante.
 */
export default function SiteLink({
  href,
  name,
  className,
  children,
}: {
  href?: string | null;
  /** Nom de l'organisation (ex. « Lamuka Communication »), repris dans le message. */
  name: string;
  className?: string;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  if (siteAvailable(href)) {
    return (
      <a href={href!} target="_blank" rel="noopener noreferrer" className={className} aria-label={`${name} : ouvrir le site (nouvel onglet)`}>
        {children}
      </a>
    );
  }

  return (
    <>
      <button type="button" className={className} onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="site-off-title"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="m-auto w-[min(92vw,26rem)] rounded-[2rem] bg-white p-0 text-plum shadow-2xl backdrop:bg-plum/70 backdrop:backdrop-blur-sm"
      >
        <div className="p-8 text-center sm:p-10">
          <span aria-hidden="true" className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-petal text-rose-deep">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </span>
          <h2 id="site-off-title" className="mt-5 font-display text-2xl font-extrabold normal-case tracking-normal">
            Site non disponible
          </h2>
          <p className="mt-3 leading-relaxed text-plum/75">
            Le site de <strong>{name}</strong> n&apos;est pas encore en ligne. Il sera bientôt disponible.
          </p>
          <button type="button" onClick={() => dialog.current?.close()} className="btn btn-primary mt-7 w-full sm:w-auto">
            Fermer
          </button>
        </div>
      </dialog>
    </>
  );
}
