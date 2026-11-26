"use client";

import { selectContactReason } from "@/lib/site-state";

/** Lien vers #contact qui présélectionne un motif dans le formulaire. */
export default function ReasonLink({
  reason,
  children,
  className = "btn btn-primary",
}: {
  reason: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a href="#contact" className={className} onClick={() => selectContactReason(reason)}>
      {children}
    </a>
  );
}
