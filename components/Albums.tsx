import data from "@/data/albums.json";
import { getSectionItems } from "@/server/services/sections";
import AlbumCard from "./AlbumCard";
import ScrollReveal from "./ScrollReveal";

type Album = { title: string; text: string; photos: string[] };

/**
 * « Conférences & médias en images » : albums en cartes collantes (position: sticky) qui s'empilent au défilement,
 * comme les programmes WomanCode. CSS pur ; sous lg, les cartes restent empilées normalement.
 * Contenu géré depuis l'admin (Rubriques → Albums photo).
 */
export default async function Albums({ id = "medias" }: { id?: string }) {
  const items = (await getSectionItems<Album>("albums")).filter((a) => a.photos?.length);
  if (items.length === 0) return null;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-plum/60 sm:text-sm">( {data.eyebrow} )</p>
          <h2 id={`${id}-title`} className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            {data.title}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-plum/75">{data.intro}</p>
        </ScrollReveal>

        <ol className="space-y-5 lg:space-y-0">
          {items.map((a, i) => (
            <li key={a.title + i} className="lg:sticky" style={{ top: `${6 + i * 1.1}rem` }}>
              <AlbumCard index={i} total={items.length} title={a.title} text={a.text} photos={a.photos} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
