"use client";

import { useRef } from "react";

/**
 * Bouton de téléchargement d'un document pas encore prêt : un clic ouvre une fenêtre « bientôt disponible ».
 * Dès que `available` passe à true (et que `href` pointe un vrai fichier), le bouton télécharge normalement.
 */
export default function ComingSoonButton({
  available = false,
  href,
  title,
  message,
  className,
  children,
}: {
  available?: boolean;
  href: string;
  /** Titre de la fenêtre (ex. « Kit média bientôt disponible »). */
  title: string;
  message: string;
  className?: string;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  if (available) {
    return (
      <a href={href} download className={className}>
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
        aria-labelledby="soon-title"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="m-auto w-[min(92vw,26rem)] rounded-[2rem] bg-white p-0 text-plum shadow-2xl backdrop:bg-plum/70 backdrop:backdrop-blur-sm"
      >
        <div className="p-8 text-center sm:p-10">
          <span aria-hidden="true" className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-petal text-rose-deep">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
              <path d="M14 3v5h5M9 13h6M9 17h4" />
            </svg>
          </span>
          <h2 id="soon-title" className="mt-5 font-display text-2xl font-extrabold normal-case tracking-normal">
            {title}
          </h2>
          <p className="mt-3 leading-relaxed text-plum/75">{message}</p>
          <button type="button" onClick={() => dialog.current?.close()} className="btn btn-primary mt-7 w-full sm:w-auto">
            Fermer
          </button>
        </div>
      </dialog>
    </>
  );
}
