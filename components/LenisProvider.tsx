"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Active le scroll fluide Lenis (désactivé si l'utilisateur préfère moins de mouvement). */
export default function LenisProvider() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, []);

  return null;
}
