import data from "@/data/programmes.json";
import { getSectionItems } from "@/server/services/sections";
import ScrollReveal from "./ScrollReveal";
import ProgrammeGallery from "./ProgrammeGallery";

/**
 * Une identité de couleur par programme (fond sombre teinté + couleur d'accent) pour bien les distinguer,
 * même avec beaucoup de photos. Attribuée selon la position : les programmes ajoutés plus tard en héritent.
 */
const themes = [
  { bg: "#1f1028", acc: "#ee5a96" }, // prune / rose
  { bg: "#0e1d3a", acc: "#ffc83d" }, // bleu nuit / jaune (couleurs de l'affiche Elengue Mwassi)
  { bg: "#0d2a1b", acc: "#9be15d" }, // vert forêt / citron vert
  { bg: "#34112c", acc: "#ff7a59" }, // magenta sombre / corail
  { bg: "#2c1807", acc: "#f6a823" }, // brun / ambre
  { bg: "#1e1442", acc: "#c4a8ff" }, // indigo / lavande
  { bg: "#082a2b", acc: "#3fe0c5" }, // pétrole / turquoise
];

type Programme = {
  name: string;
  tagline?: string;
  img: string;
  pos: string;
  logo?: string;
  poster?: string;
  photos?: string[];
  meta: string[][];
};

/** « 800+ jeunes filles sensibilisées » -> chiffre clé « 800+ » + légende. */
function impactBadge(meta: string[][]) {
  const m = meta.find(([k]) => k === "Impact")?.[1].match(/^(\d[\d\s  ]*\+?)\s+(.+)$/);
  return m ? { big: m[1].trim(), label: m[2] } : null;
}

/**
 * Programmes WomanCode : une liste, sans photo sur la page. Chaque ligne a sa couleur, son chiffre clé
 * et un bouton qui ouvre la galerie de CE programme (voir ProgrammeGallery).
 */
export default async function Programmes() {
  const items = await getSectionItems<Programme>("programmes");
  return (
    <section id="programmes" aria-labelledby="programmes-title" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-plum/60 sm:text-sm">( {data.eyebrow} )</p>
          <h2 id="programmes-title" className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Des programmes qui <span className="grad-text">changent</span> des vies
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-plum/75">{data.intro}</p>
        </ScrollReveal>

        <ol className="space-y-4">
          {items.map((p, i) => {
            const badge = impactBadge(p.meta);
            const th = themes[i % themes.length];
            return (
              <li key={p.name}>
                <ScrollReveal delay={(i % 4) * 0.05}>
                  <article
                    className="group relative grid items-center gap-5 overflow-hidden rounded-[1.75rem] py-6 pl-7 pr-5 text-blush shadow-xl transition-transform duration-300 hover:-translate-y-1 sm:gap-6 sm:py-7 sm:pl-9 sm:pr-8 lg:grid-cols-[auto_minmax(0,1fr)_auto_auto]"
                    style={{ background: th.bg, boxShadow: `0 18px 45px -22px ${th.acc}66` }}
                  >
                    {/* Repère de couleur du programme */}
                    <span aria-hidden="true" className="absolute inset-y-0 left-0 w-2" style={{ background: th.acc }} />
                    <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full opacity-20 blur-3xl" style={{ background: th.acc }} />

                    <span className="relative font-display text-5xl font-extrabold leading-none tabular-nums sm:text-6xl" style={{ color: th.acc }} aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <div className="relative min-w-0">
                      <h3 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{p.name}</h3>
                      {p.tagline && (
                        <p className="mt-1.5 text-base font-medium text-blush/80 sm:text-lg">{p.tagline}</p>
                      )}
                    </div>

                    {badge ? (
                      <p className="relative lg:text-right">
                        <span className="block font-display text-3xl font-extrabold leading-none sm:text-4xl" style={{ color: th.acc }}>
                          {badge.big}
                        </span>
                        <span className="mt-1 block max-w-[11rem] text-[0.7rem] font-bold uppercase leading-tight tracking-wider text-blush/70 lg:ml-auto">{badge.label}</span>
                      </p>
                    ) : (
                      <span aria-hidden="true" className="hidden lg:block" />
                    )}

                    <div className="relative">
                      <ProgrammeGallery
                        name={p.name}
                        cover={p.img.startsWith("/") ? p.img : `/images/justel/${p.img}`}
                        poster={p.poster}
                        photos={p.photos ?? []}
                        accent={th.acc}
                        bg={th.bg}
                      />
                    </div>
                  </article>
                </ScrollReveal>
              </li>
            );
          })}
        </ol>

        <ScrollReveal className="mt-6">
          <dl className="grid grid-cols-2 gap-6 rounded-[2rem] bg-white/50 p-6 text-center ring-1 ring-plum/10 sm:grid-cols-5 sm:p-8">
            {data.figures.map(([v, l]) => (
              <div key={l}>
                <dd className="font-display text-3xl font-extrabold grad-text sm:text-4xl">{v}</dd>
                <dt className="mt-1 text-xs font-semibold uppercase tracking-widest text-plum/60">{l}</dt>
              </div>
            ))}
          </dl>
        </ScrollReveal>
      </div>
    </section>
  );
}
