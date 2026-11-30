import Image from "next/image";
import Link from "next/link";
import data from "@/data/ambassadrices.json";
import { getSectionItems } from "@/server/services/sections";
import { initials, type Ambassadrice } from "@/shared/ambassadrices";
import Section from "./Section";
import ScrollReveal from "./ScrollReveal";
import { ArrowRight } from "./icons";

/**
 * Ambassadrices WomanCode : cartes-portraits ; un clic sur la photo ouvre la page de l'ambassadrice.
 * Contenu géré depuis l'admin (Rubriques → Ambassadrices).
 */
export default async function Ambassadrices({ id = "ambassadrices" }: { id?: string }) {
  const items = await getSectionItems<Ambassadrice>("ambassadrices");
  if (items.length === 0) return null;
  return (
    <Section id={id} eyebrow={data.eyebrow} title={data.title} intro={data.intro}>
      <ul className="mx-auto flex max-w-6xl flex-wrap justify-center gap-6 lg:gap-8">
        {items.map((a, i) => (
          <li key={a.slug} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1.34rem)]">
            <ScrollReveal delay={Math.min(i, 5) * 0.08} className="h-full">
              <Link
                href={`/womancode/ambassadrices/${a.slug}`}
                aria-label={`${a.name} : découvrir son histoire`}
                className="group relative block aspect-[3/4] overflow-hidden rounded-[2rem] bg-plum shadow-[0_24px_60px_-24px_rgba(27,21,32,0.55)] outline-none ring-rose-deep/60 transition-transform duration-500 hover:-translate-y-1.5 focus-visible:ring-4"
              >
                {a.photo ? (
                  <Image
                    src={a.photo}
                    alt={`Portrait de ${a.name}`}
                    fill
                    sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 92vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    style={{ objectPosition: a.pos || "50% 25%" }}
                  />
                ) : (
                  <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-gradient-to-br from-rose-deep to-plum font-display text-7xl font-extrabold text-white/90">
                    {initials(a.name)}
                  </span>
                )}
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#1b1520]/90 via-[#1b1520]/20 to-transparent" />

                {a.featured && (
                  <span className="absolute left-4 top-4 rounded-full bg-gold px-3.5 py-1.5 text-[0.7rem] font-extrabold uppercase tracking-widest text-plum shadow-lg">
                    ★ À la tête du réseau
                  </span>
                )}

                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white sm:p-7">
                  <span className="min-w-0">
                    <span className="block font-script text-2xl font-bold leading-none text-gold">{a.role}</span>
                    <span className="mt-2 block font-display text-2xl font-extrabold leading-tight sm:text-[1.7rem]">{a.name}</span>
                    {a.activity && <span className="mt-1.5 block text-sm leading-snug text-white/75">{a.activity}</span>}
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-plum transition-all duration-300 group-hover:translate-x-1 group-hover:bg-rose-deep group-hover:text-white"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </span>
                </span>
              </Link>
            </ScrollReveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
