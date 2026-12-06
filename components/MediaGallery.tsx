"use client";

import { useRef, useState } from "react";
import Image from "next/image";

export type Photo = { src: string; alt: string; w: number; h: number; span: string; blur?: string; pos?: string; cat?: string };
const PAGE_SIZE = 12;
export type Category = { id: string; label: string };
export type Video = { title: string; poster: string; youtubeId: string; src: string; /** Lien externe (Vimeo, Facebook…) : ouvert dans un nouvel onglet. */ href?: string };
type Current = { kind: "photo"; item: Photo } | { kind: "video"; item: Video } | null;

/**
 * Galerie photo + vidéo avec lightbox (<dialog> natif : Échap, focus géré par le navigateur).
 * layout "preview" : 3 photos pour l'accueil. layout "full" : onglets Photos / Vidéos, filtres par
 * catégorie, colonnes au ratio naturel des images, visionneuse avec flèches (← →).
 * Les vidéos YouTube ne se chargent qu'au clic (youtube-nocookie) ; sinon fichier .mp4 local.
 */
export default function MediaGallery({
  photos,
  videos = [],
  categories = [],
  layout = "full",
}: {
  photos: Photo[];
  videos?: Video[];
  categories?: Category[];
  layout?: "preview" | "full";
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<Current>(null);
  const [tab, setTab] = useState<"photos" | "videos">("photos");
  const [cat, setCat] = useState<string>("all");
  const [page, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);

  const open = (c: NonNullable<Current>) => {
    setCurrent(c);
    dialog.current?.showModal();
  };

  const preview = layout === "preview";
  const list = preview ? photos.slice(0, 3) : cat === "all" ? photos : photos.filter((p) => p.cat === cat);
  // Pagination (page « full » uniquement) : PAGE_SIZE photos par page
  const pages = preview ? 1 : Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const shown = preview ? list : list.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);
  const goTo = (n: number) => {
    setPage(n);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const labelOf = (id?: string) => categories.find((c) => c.id === id)?.label;

  // Navigation précédente / suivante dans la visionneuse (photos de la sélection courante)
  const step = (d: number) => {
    if (current?.kind !== "photo") return;
    const i = list.findIndex((p) => p.src === current.item.src);
    if (i < 0) return;
    setCurrent({ kind: "photo", item: list[(i + d + list.length) % list.length] });
  };

  const photoGrid = preview ? (
    <ul className="grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:gap-4 lg:auto-rows-[15rem] lg:grid-cols-3">
      {shown.map((it, i) => (
        <li key={it.src} className={i === 0 ? "col-span-2 row-span-2" : ""}>
          <button
            type="button"
            onClick={() => open({ kind: "photo", item: it })}
            aria-label={`Agrandir : ${it.alt}`}
            className="group relative block h-full w-full overflow-hidden rounded-2xl bg-petal shadow-md shadow-rose-deep/10"
          >
            <Image
              src={it.src}
              alt={it.alt}
              width={it.w}
              height={it.h}
              loading="lazy"
              {...(it.blur ? { placeholder: "blur" as const, blurDataURL: it.blur } : {})}
              style={it.pos ? { objectPosition: it.pos } : undefined}
              sizes="(min-width: 1024px) 40vw, 50vw"
              className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${it.h > it.w ? "object-[50%_15%]" : "object-center"}`}
            />
          </button>
        </li>
      ))}
    </ul>
  ) : (
    <ul className="columns-2 gap-3 sm:gap-4 lg:columns-3 [&>li]:mb-3 sm:[&>li]:mb-4">
      {shown.map((it) => (
        <li key={it.src} className="break-inside-avoid">
          <button
            type="button"
            onClick={() => open({ kind: "photo", item: it })}
            aria-label={`Agrandir : ${it.alt}`}
            className="group relative block w-full overflow-hidden rounded-2xl bg-petal shadow-md shadow-rose-deep/10"
          >
            <Image
              src={it.src}
              alt={it.alt}
              width={it.w}
              height={it.h}
              loading="lazy"
              {...(it.blur ? { placeholder: "blur" as const, blurDataURL: it.blur } : {})}
              sizes="(min-width: 1024px) 33vw, 50vw"
              className="h-auto w-full transition-transform duration-700 group-hover:scale-105"
            />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
            {labelOf(it.cat) && (
              <span className="absolute bottom-3 left-3 rounded-full bg-blush/90 px-3 py-1 text-xs font-bold text-plum opacity-0 transition-all duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 sm:translate-y-2 sm:group-hover:translate-y-0">
                {labelOf(it.cat)}
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );

  const videoGrid = (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((v) => (
        <li key={v.title}>
          <button type="button" onClick={() => open({ kind: "video", item: v })} className="group block w-full text-left" aria-label={`Lire la vidéo : ${v.title}`}>
            <span className="relative block aspect-video overflow-hidden rounded-2xl bg-plum shadow-md shadow-rose-deep/10">
              <Image src={v.poster} alt="" width={1280} height={720} loading="lazy" sizes="(min-width: 1024px) 33vw, 100vw" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-rose-deep pl-1 text-2xl text-white shadow-xl transition-transform duration-300 group-hover:scale-110">▶</span>
              </span>
            </span>
            <span className="mt-3 block font-semibold">{v.title}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {!preview && videos.length > 0 && (
        <div role="tablist" aria-label="Type de média" className="mb-8 inline-flex rounded-full bg-petal p-1">
          {(["photos", "videos"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`rounded-full px-6 py-2 text-sm font-semibold transition-colors ${tab === k ? "bg-rose-deep text-white shadow" : "text-plum hover:bg-blush"}`}
            >
              {k === "photos" ? `Photos (${photos.length})` : `Vidéos (${videos.length})`}
            </button>
          ))}
        </div>
      )}

      {!preview && tab === "photos" && categories.length > 0 && (
        <div role="group" aria-label="Filtrer par catégorie" className="mb-8 flex flex-wrap gap-2">
          {[{ id: "all", label: "Toutes" }, ...categories].map((c) => {
            const n = c.id === "all" ? photos.length : photos.filter((p) => p.cat === c.id).length;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={cat === c.id}
                onClick={() => {
                  setCat(c.id);
                  setPage(1);
                }}
                className={`rounded-full border px-5 py-2 text-sm font-semibold transition-colors ${cat === c.id ? "border-transparent bg-plum text-blush shadow" : "border-plum/20 bg-white/40 text-plum hover:border-rose-deep hover:text-rose-deep"}`}
              >
                {c.label} <span className={cat === c.id ? "text-gold" : "text-plum/50"}>{n}</span>
              </button>
            );
          })}
        </div>
      )}

      <div ref={top} className="scroll-mt-24" />
      <div role={preview ? undefined : "tabpanel"}>{preview || tab === "photos" ? photoGrid : videoGrid}</div>

      {!preview && tab === "photos" && pages > 1 && (
        <nav aria-label="Pagination de la galerie" className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={() => goTo(cur - 1)} disabled={cur === 1} aria-label="Page précédente" className="rounded-full border border-plum/20 bg-white/40 px-4 py-2 text-sm font-semibold text-plum transition-colors hover:border-rose-deep hover:text-rose-deep disabled:pointer-events-none disabled:opacity-40">
            ← <span className="hidden sm:inline">Précédent</span>
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1)
            .filter((n) => n === 1 || n === pages || Math.abs(n - cur) <= 1)
            .map((n, i, arr) => (
              <span key={n} className="flex items-center gap-2">
                {i > 0 && n - arr[i - 1] > 1 && <span aria-hidden="true" className="px-1 text-plum/50">…</span>}
                <button
                  type="button"
                  onClick={() => goTo(n)}
                  aria-label={`Page ${n}`}
                  aria-current={n === cur ? "page" : undefined}
                  className={`grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm font-bold transition-colors ${n === cur ? "bg-plum text-blush shadow" : "border border-plum/20 bg-white/40 text-plum hover:border-rose-deep hover:text-rose-deep"}`}
                >
                  {n}
                </button>
              </span>
            ))}
          <button type="button" onClick={() => goTo(cur + 1)} disabled={cur === pages} aria-label="Page suivante" className="rounded-full border border-plum/20 bg-white/40 px-4 py-2 text-sm font-semibold text-plum transition-colors hover:border-rose-deep hover:text-rose-deep disabled:pointer-events-none disabled:opacity-40">
            <span className="hidden sm:inline">Suivant</span> →
          </button>
          <p className="basis-full text-center text-sm text-plum/60" aria-live="polite">
            Photos {(cur - 1) * PAGE_SIZE + 1}–{Math.min(cur * PAGE_SIZE, list.length)} sur {list.length}
          </p>
        </nav>
      )}

      <dialog
        ref={dialog}
        aria-label={current ? (current.kind === "photo" ? current.item.alt : current.item.title) : "Média agrandi"}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        onClose={() => setCurrent(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-auto max-h-[92vh] max-w-[92vw] overflow-visible rounded-2xl bg-transparent p-0 backdrop:bg-plum/85"
      >
        {current && (
          <div className="relative">
            {current.kind === "photo" ? (
              <>
                <Image src={current.item.src} alt={current.item.alt} width={current.item.w} height={current.item.h} sizes="92vw" className="max-h-[82vh] w-auto rounded-2xl object-contain" />
                <p className="mt-3 text-center text-sm text-blush">{current.item.alt}</p>
                {list.length > 1 && (
                  <>
                    <button type="button" onClick={() => step(-1)} aria-label="Photo précédente" className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-blush/90 text-xl text-plum shadow-lg hover:bg-white">
                      ‹
                    </button>
                    <button type="button" onClick={() => step(1)} aria-label="Photo suivante" className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-blush/90 text-xl text-plum shadow-lg hover:bg-white">
                      ›
                    </button>
                  </>
                )}
              </>
            ) : (
              <div className="w-[min(92vw,60rem)]">
                <div className="aspect-video overflow-hidden rounded-2xl bg-plum">
                  {current.item.src ? (
                    <video src={current.item.src} poster={current.item.poster} controls autoPlay playsInline className="h-full w-full" />
                  ) : current.item.youtubeId ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${current.item.youtubeId}?autoplay=1&rel=0`}
                      title={current.item.title}
                      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                      allowFullScreen
                      className="h-full w-full"
                    />
                  ) : current.item.href ? (
                    <div className="grid h-full place-items-center p-8 text-center text-blush">
                      <a href={current.item.href} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                        Voir la vidéo <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  ) : (
                    <div className="grid h-full place-items-center p-8 text-center text-blush">
                      <p>
                        Vidéo à venir.
                        <br />
                        <span className="text-sm text-blush/70">Ajoutez un « youtubeId » ou un fichier « src » dans data/gallery.json.</span>
                      </p>
                    </div>
                  )}
                </div>
                <p className="mt-3 text-center text-sm text-blush">{current.item.title}</p>
              </div>
            )}
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Fermer"
              className="absolute -right-3 -top-3 grid h-10 w-10 place-items-center rounded-full bg-blush text-plum shadow-lg"
            >
              ✕
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
