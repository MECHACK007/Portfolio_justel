"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { selectContactReason } from "@/components/site-state";

/**
 * Lien vers le formulaire de contact avec un motif présélectionné.
 * Sur l'accueil : ancre #contact. Ailleurs : navigation vers /#contact
 * (le motif est mémorisé en sessionStorage puis relu par le formulaire).
 */
export default function ReasonLink({
  reason,
  children,
  className = "btn btn-primary",
}: {
  reason: string;
  children: React.ReactNode;
  className?: string;
}) {
  const home = usePathname() === "/";
  if (home) {
    return (
      <a href="#contact" className={className} onClick={() => selectContactReason(reason)}>
        {children}
      </a>
    );
  }
  return (
    <Link href="/#contact" className={className} onClick={() => selectContactReason(reason)}>
      {children}
    </Link>
  );
}
