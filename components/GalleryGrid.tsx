"use client";

import { useRef, useState } from "react";
import Image from "next/image";

type Item = { src: string; alt: string; w: number; h: number; span: string };

/** Grille façon magazine + lightbox simple basée sur <dialog> (Échap, focus géré par le navigateur). */
export default function GalleryGrid({ items }: { items: Item[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<Item | null>(null);

  const open = (it: Item) => {
    setCurrent(it);
    dialog.current?.showModal();
  };

  return (
    <>
      <ul className="grid grid-flow-dense auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[14rem] sm:gap-4 lg:grid-cols-4">
        {items.map((it) => (
          <li
            key={it.src}
            className={`${it.span === "row" ? "row-span-2" : ""} ${it.span === "col" ? "col-span-2" : ""}`}
          >
            <button
              type="button"
              onClick={() => open(it)}
              aria-label={`Agrandir : ${it.alt}`}
              className="group relative block h-full w-full overflow-hidden rounded-2xl bg-petal"
            >
              <Image
                src={it.src}
                alt={it.alt}
                width={it.w}
                height={it.h}
                loading="lazy"
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={current?.alt ?? "Image agrandie"}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        onClose={() => setCurrent(null)}
        className="m-auto max-h-[92vh] max-w-[92vw] overflow-visible rounded-2xl bg-transparent p-0 backdrop:bg-plum/80"
      >
        {current && (
          <div className="relative">
            <Image
              src={current.src}
              alt={current.alt}
              width={current.w}
              height={current.h}
              sizes="92vw"
              className="max-h-[85vh] w-auto rounded-2xl object-contain"
            />
            <p className="mt-3 text-center text-sm text-blush">{current.alt}</p>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Fermer l'image"
              className="absolute -top-3 -right-3 grid h-10 w-10 place-items-center rounded-full bg-blush text-plum shadow-lg"
            >
              ✕
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
