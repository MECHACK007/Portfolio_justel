"use client";

import { openContactMenu } from "@/components/site-state";

/** Bouton qui ouvre le menu de contact flottant (utilisable partout dans le site). */
export default function ContactTrigger({
  children,
  className = "btn btn-primary",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button type="button" className={className} onClick={openContactMenu}>
      {children}
    </button>
  );
}
