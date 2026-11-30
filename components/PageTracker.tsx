"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Compte une page vue à chaque changement de page (mesure d'audience interne, sans cookie).
 * La provenance (document.referrer) n'est envoyée qu'à la première page de la visite.
 */
export default function PageTracker() {
  const pathname = usePathname();
  const first = useRef(true);
  const last = useRef<string | null>(null); // évite le double envoi (effets rejoués en développement)

  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    const body = JSON.stringify({ path: pathname, ref: first.current ? document.referrer : "" });
    first.current = false;
    fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  }, [pathname]);

  return null;
}
