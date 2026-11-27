"use client";

import { useRef, useState } from "react";
import {
  m,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import ReasonLink from "./ReasonLink";

export type JourneyItem = { year: string; tag: string; title: string; text: string; roles?: string[]; cta?: string };

/** Distance (px) entre deux étapes sur l'axe Z. */
const DEPTH = 900;

/* ---------- Carte d'étape (design commun 3D / liste) ---------- */
function CardBody({ item, index, total }: { item: JourneyItem; index: number; total: number }) {
  return (
    <article className="rounded-[2rem] border border-white/60 bg-gradient-to-br from-blush to-petal p-5 text-plum shadow-[0_30px_80px_-20px_rgba(214,51,108,0.55)] sm:p-9">
      <div className="flex items-center justify-between gap-4">
        <span className="rounded-full bg-rose-deep/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-rose-deep">
          {item.tag}
        </span>
        <span className="text-xs font-semibold tabular-nums text-plum/60">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>
      <p className="mt-3 font-display text-4xl font-semibold leading-none text-rose-deep sm:mt-5 sm:text-6xl">{item.year}</p>
      <span aria-hidden="true" className="my-3 block h-px w-12 bg-gold sm:my-5" />
      <h3 className="font-display text-xl font-semibold leading-snug sm:text-3xl">{item.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-plum/80 sm:mt-3 sm:text-base">{item.text}</p>
      {item.roles && (
        <ul className="mt-3 space-y-1.5 border-t border-plum/10 pt-3 sm:mt-5 sm:space-y-2 sm:pt-4" aria-label="Fonctions occupées">
          {item.roles.map((r) => (
            <li key={r} className="flex items-start gap-2.5 text-xs font-semibold leading-snug sm:text-sm">
              <span aria-hidden="true" className="mt-0.5 text-gold">✦</span>
              {r}
            </li>
          ))}
        </ul>
      )}
      {item.cta && (
        <ReasonLink reason="Collaboration / Communication" className="btn btn-primary mt-6 hidden md:inline-flex">
          {item.cta} <span aria-hidden="true">→</span>
        </ReasonLink>
      )}
    </article>
  );
}

/* ---------- Une étape placée dans la profondeur ---------- */
function Step({ item, i, total, p }: { item: JourneyItem; i: number; total: number; p: MotionValue<number> }) {
  const step = 1 / (total - 1);
  // Invisible au loin → net au niveau de la caméra → s'efface en passant devant
  const opacity = useTransform(p, [(i - 1.4) * step, (i - 0.45) * step, (i + 0.15) * step, (i + 0.85) * step], [0, 1, 1, 0]);
  const pointerEvents = useTransform(opacity, (v) => (v > 0.7 ? "auto" : "none"));
  const side = i % 2 === 0 ? -1 : 1;

  return (
    <m.div
      className="absolute inset-0 grid place-items-center px-4 pb-44 pt-20 [transform-style:preserve-3d] sm:pb-12 sm:pt-12"
      style={{ z: -i * DEPTH, opacity, pointerEvents }}
    >
      <div
        className="w-[min(88vw,30rem)] [--x:0px] [--ry:0deg] md:[--x:calc(var(--s)*17vw)] md:[--ry:calc(var(--s)*-12deg)] md:[transform:translate3d(var(--x),0,0)_rotateY(var(--ry))]"
        style={{ "--s": side } as React.CSSProperties}
      >
        <CardBody item={item} index={i} total={total} />
      </div>
    </m.div>
  );
}

/* Décor : anneaux (tunnel) et particules, positions déterministes (pas d'aléa → pas de décalage d'hydratation) */
const seeded = (n: number) => {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

function Scenery({ total }: { total: number }) {
  const rings = Array.from({ length: total + 5 }, (_, k) => k);
  const dots = Array.from({ length: 18 }, (_, k) => k);
  return (
    <>
      {rings.map((k) => (
        <div
          key={`r${k}`}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[72vmin] w-[72vmin] rounded-[3rem] border border-rose-soft/25"
          style={{ transform: `translate3d(-50%,-50%,${-k * (DEPTH * 0.8)}px) rotate(${k * 11}deg)` }}
        />
      ))}
      {dots.map((k) => (
        <span
          key={`d${k}`}
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-full ${k % 5 === 0 ? "bg-gold/70" : "bg-rose-soft/60"}`}
          style={{
            left: `${seeded(k + 1) * 100}%`,
            top: `${seeded(k + 50) * 100}%`,
            width: 3 + seeded(k + 9) * 5,
            height: 3 + seeded(k + 9) * 5,
            transform: `translateZ(${-seeded(k + 99) * total * DEPTH}px)`,
          }}
        />
      ))}
    </>
  );
}

/* ---------- Tunnel 3D piloté par le scroll ---------- */
function Tunnel({ items }: { items: JourneyItem[] }) {
  const total = items.length;
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 220, damping: 30, mass: 0.35 });
  // Avancée de la caméra : uniquement transform (translateZ)
  const z = useTransform(p, [0, 1], [0, (total - 1) * DEPTH]);
  const barScale = useTransform(p, [0, 1], [0, 1]);
  const hintOpacity = useTransform(p, [0, 0.04], [1, 0]);

  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(total - 1, Math.max(0, Math.round(v * (total - 1))))));

  // Inclinaison douce selon la souris (desktop)
  const px = useSpring(useMotionValue(0), { stiffness: 50, damping: 18 });
  const py = useSpring(useMotionValue(0), { stiffness: 50, damping: 18 });
  const rotateY = useTransform(px, [-1, 1], [-5, 5]);
  const rotateX = useTransform(py, [-1, 1], [3, -3]);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    px.set((e.clientX / window.innerWidth - 0.5) * 2);
    py.set((e.clientY / window.innerHeight - 0.5) * 2);
  };

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (i / (total - 1)) * range, behavior: "smooth" });
  };

  return (
    <div ref={ref} style={{ "--n": total } as React.CSSProperties} className="relative h-[calc(var(--n)*42vh+100vh)] sm:h-[calc(var(--n)*55vh+100vh)]">
      <div
        className="sticky top-0 h-svh overflow-hidden"
        style={{ perspective: 1100, perspectiveOrigin: "50% 45%" }}
        onPointerMove={onMove}
      >
        {/* Lueur centrale */}
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[110vmin] w-[110vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(224,32,127,0.28),transparent)]" />

        {/* Année géante en arrière-plan */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden">
          <span
            key={active}
            className="font-display text-[26vw] font-semibold leading-none tracking-tight text-blush/[0.05] [animation:reveal-up_0.7s_both]"
          >
            {items[active].year.replace("Aujourd'hui", "Demain")}
          </span>
        </div>

        {/* Scène 3D */}
        <m.div className="absolute inset-0 will-change-transform [transform-style:preserve-3d]" style={{ z, rotateX, rotateY }}>
          <Scenery total={total} />
          {items.map((it, i) => (
            <Step key={it.year + it.title} item={it} i={i} total={total} p={p} />
          ))}
        </m.div>

        {/* Indice de défilement */}
        <m.p
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-[9.5rem] text-center text-xs font-semibold uppercase tracking-[0.3em] text-blush/70 sm:bottom-24"
        >
          ↓ Défilez pour avancer
        </m.p>

        {/* Rail de navigation */}
        <nav aria-label="Étapes du parcours" className="absolute inset-x-0 bottom-24 mx-auto w-[min(88vw,34rem)] sm:bottom-6">
          <div className="relative">
            <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-blush/20" />
            <m.div aria-hidden="true" style={{ scaleX: barScale }} className="absolute inset-x-0 top-1/2 h-px origin-left -translate-y-1/2 bg-gold" />
            <ol className="relative flex justify-between">
              {items.map((it, i) => (
                <li key={it.year}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Aller à l'étape ${it.year} : ${it.title}`}
                    aria-current={i === active ? "step" : undefined}
                    className="group grid h-9 w-9 place-items-center"
                  >
                    <span
                      className={`block rounded-full transition-all duration-300 ${
                        i === active ? "h-3.5 w-3.5 bg-gold" : i < active ? "h-2.5 w-2.5 bg-gold/70" : "h-2.5 w-2.5 bg-blush/40 group-hover:bg-blush"
                      }`}
                    />
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </nav>
      </div>
    </div>
  );
}

/* ---------- Version simple (mouvement réduit) : liste verticale ---------- */
function List({ items }: { items: JourneyItem[] }) {
  return (
    <ol className="mx-auto grid max-w-2xl gap-6 px-5 pb-24 sm:px-8">
      {items.map((it, i) => (
        <li key={it.year + it.title}>
          <CardBody item={it} index={i} total={items.length} />
        </li>
      ))}
    </ol>
  );
}

export default function JourneyTunnel({ items }: { items: JourneyItem[] }) {
  const reduced = useReducedMotion();
  return reduced ? <List items={items} /> : <Tunnel items={items} />;
}
