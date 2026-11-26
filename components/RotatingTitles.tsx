"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/**
 * Titres qui défilent en alternance. Les lecteurs d'écran reçoivent la liste complète
 * (le texte animé est masqué avec aria-hidden). Mouvement réduit : liste statique.
 */
export default function RotatingTitles({ titles, className }: { titles: string[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % titles.length), 2800);
    return () => clearInterval(id);
  }, [reduced, titles.length]);

  return (
    <p className={className}>
      <span className="sr-only">{titles.join(", ")}</span>
      {reduced ? (
        <span aria-hidden="true">{titles.join(" · ")}</span>
      ) : (
        <span aria-hidden="true" className="relative block h-[2.6em] overflow-hidden sm:h-[1.5em]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={index}
              className="absolute inset-x-0 top-0 block"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              {titles[index]}
            </motion.span>
          </AnimatePresence>
        </span>
      )}
    </p>
  );
}
