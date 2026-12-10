import Image from "next/image";
import data from "@/data/partenaires.json";
import { getSectionItems } from "@/server/services/sections";
import SectionHead from "./SectionHead";

/** Pastille de logo : image si `logo` est renseigné, sinon initiale sur dégradé. */
function Badge({ name, logo, wide = false }: { name: string; logo?: string; wide?: boolean }) {
  return logo ? (
    <Image
      src={logo}
      alt=""
      width={wide ? 112 : 64}
      height={64}
      className={`h-16 shrink-0 rounded-2xl bg-white object-contain ${wide ? "w-28 p-2.5" : "w-16 p-1.5"}`}
    />
  ) : (
    <span
      aria-hidden="true"
      className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-rose-deep font-display text-2xl font-extrabold text-white shadow-lg shadow-rose-deep/25"
    >
      {name.charAt(0)}
    </span>
  );
}

/**
 * Partenaires & institutions : une seule rangée qui défile en continu (CSS pur, transform seulement).
 * Pause au survol ou au focus ; bords fondus ; la liste est dupliquée pour une boucle sans saut
 * (le doublon est masqué aux lecteurs d'écran). Mouvement réduit : rangée défilable à la main.
 */
export default async function Partenaires() {
  const [rows, insts] = await Promise.all([
    getSectionItems<(typeof data.items)[number]>("partenaires"),
    getSectionItems<{ name: string; logo?: string }>("institutions"),
  ]);
  const partners = [...rows] as { name: string; relation: string; logo?: string; logoWide?: boolean }[];
  // APERÇU LOCAL TEMPORAIRE : en développement, montre les partenaires du fichier pas encore en base
  if (process.env.NODE_ENV !== "production") {
    const have = new Set(partners.map((p) => p.name.trim().toLowerCase()));
    for (const p of data.items as typeof partners) if (!have.has(p.name.trim().toLowerCase())) partners.push(p);
  }
  // Les institutions (rubrique admin « Institutions ») s'ajoutent aux partenaires, sans doublon de nom
  const known = new Set(partners.map((p) => p.name.trim().toLowerCase()));
  const extra = insts
    .filter((i) => !known.has(i.name.trim().toLowerCase()))
    .map((i) => ({ name: i.name, relation: "Institution", logo: i.logo, logoWide: true }));
  const items = [...partners, ...extra];

  return (
    <section id="partenaires" aria-labelledby="partenaires-title" className="scroll-mt-20 overflow-hidden py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead id="partenaires-title" eyebrow={data.eyebrow} title={data.title} intro={data.intro} />
      </div>

      <div
        className="marquee overflow-x-auto py-6 motion-safe:overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]"
        role="region"
        aria-label="Partenaires et institutions"
      >
        <ul className="marquee-track items-stretch gap-5 pr-5" style={{ animationDuration: "55s" }}>
          {[...items, ...items].map((p, i) => (
            <li key={i} aria-hidden={i >= items.length} className="shrink-0">
              <div className="group relative flex h-full w-[19rem] items-center gap-4 overflow-hidden rounded-3xl bg-white p-5 shadow-[0_10px_40px_-14px_rgba(27,21,32,0.14)] transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-plum/20">
                <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gold/30 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                <Badge name={p.name} logo={p.logo} wide={p.logoWide} />
                <div className="relative min-w-0">
                  <h3 className="font-display text-lg font-extrabold leading-snug">{p.name}</h3>
                  <p className="mt-0.5 text-sm leading-snug text-plum/70">{p.relation}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
