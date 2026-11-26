"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useSiteReady } from "@/lib/use-site-ready";

/** Titre H1 dont chaque mot monte depuis un masque (transform uniquement). */
export default function AnimatedName({ text, className }: { text: string; className?: string }) {
  const ready = useSiteReady();
  const reduced = useReducedMotion();
  const words = text.split(" ");

  return (
    <h1 className={className}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            initial={reduced ? false : { y: "110%" }}
            animate={ready || reduced ? { y: "0%" } : { y: "110%" }}
            transition={{ duration: 0.9, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            {word}
          </motion.span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </h1>
  );
}
