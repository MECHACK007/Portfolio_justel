"use client";

import { useState } from "react";
import ReasonLink from "./ReasonLink";
import { ArrowRight, Check, Plus } from "./icons";

export type JourneyItem = { year: string; tag: string; title: string; text: string; roles?: string[]; cta?: string };

/**
 * Parcours : liste d'étapes dépliables (une ouverte à la fois). Chaque ligne = année, intitulé, bouton « + ».
 * Accessible : vrais boutons avec aria-expanded, contenu replié rendu inerte. Ouverture animée en CSS (grid-rows).
 */
export default function JourneyList({ items }: { items: JourneyItem[] }) {
  const [open, setOpen] = useState<number>(0);

  return (
    <ol className="mx-auto max-w-5xl border-b border-plum/15">
      {items.map((it, i) => {
        const isOpen = open === i;
        const panel = `journey-panel-${i}`;
        return (
          <li key={it.year + it.title} className="border-t border-plum/15">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="group grid w-full grid-cols-[6.5rem_1fr_auto] items-center gap-3 py-5 text-left sm:grid-cols-[11rem_1fr_auto] sm:gap-8 sm:py-7"
              >
                <span className="font-display text-xl font-extrabold tabular-nums leading-none text-rose-deep sm:text-4xl">{it.year}</span>
                <span className="min-w-0">
                  <span className="block text-[0.65rem] font-bold uppercase tracking-[0.22em] text-plum/50 sm:text-xs">{it.tag}</span>
                  <span className="mt-1 block font-display text-lg font-extrabold uppercase leading-tight transition-colors group-hover:text-rose-deep sm:text-3xl">
                    {it.title}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border shadow-sm transition-all duration-300 sm:h-12 sm:w-12 ${
                    isOpen ? "rotate-45 border-rose-deep bg-rose-deep text-white" : "border-plum/80 bg-white group-hover:bg-plum group-hover:text-blush"
                  }`}
                >
                  <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
              </button>
            </h3>

            <div
              id={panel}
              role="region"
              aria-label={`Détails : ${it.title}`}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                <div className="grid gap-5 pb-8 sm:grid-cols-[11rem_1fr] sm:gap-8 sm:pb-10">
                  <span aria-hidden="true" className="hidden sm:block" />
                  <div className="max-w-3xl">
                    <p className="text-base leading-relaxed text-plum/75 sm:text-lg">{it.text}</p>
                    {it.roles && it.roles.length > 0 && (
                      <ul className="mt-5 grid gap-2.5" aria-label="Fonctions occupées">
                        {it.roles.map((r) => (
                          <li key={r} className="flex items-start gap-3 text-sm font-semibold leading-snug sm:text-base">
                            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-rose-deep/10 text-rose-deep">
                              <Check className="h-3 w-3" />
                            </span>
                            {r}
                          </li>
                        ))}
                      </ul>
                    )}
                    {it.cta && (
                      <ReasonLink reason="Collaboration / Communication" className="btn btn-primary mt-6">
                        {it.cta} <ArrowRight className="h-4 w-4" />
                      </ReasonLink>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
