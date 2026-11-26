"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";

/** Pose data-inview="true" quand le bloc entre à l'écran (le CSS fait le reste). */
export default function InViewFlag({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  return (
    <div ref={ref} className={className} data-inview={inView}>
      {children}
    </div>
  );
}
