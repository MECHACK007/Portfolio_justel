"use client";

import { LazyMotion, domAnimation } from "framer-motion";

/** Charge uniquement les fonctionnalités d'animation DOM de Framer Motion (bundle plus léger). */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  );
}
