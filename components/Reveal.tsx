"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useSiteReady } from "@/lib/use-site-ready";

/** Apparition douce (opacity + translateY) déclenchée quand le preloader a fini. */
export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ready = useSiteReady();
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      animate={ready || reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
