"use client";

import { m, useReducedMotion } from "framer-motion";

/** Texte révélé mot par mot au scroll (opacity + translateY). */
export default function WordReveal({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  const words = text.split(" ");
  return (
    <m.p
      className={className}
      initial={reduced ? "show" : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -20% 0px" }}
      transition={{ staggerChildren: 0.06 }}
    >
      {words.map((w, i) => (
        <m.span
          key={i}
          className="inline-block"
          variants={{ hidden: { opacity: 0.12, y: 10 }, show: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </m.span>
      ))}
    </m.p>
  );
}
