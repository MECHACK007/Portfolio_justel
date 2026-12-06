import Image from "next/image";
import data from "@/data/womancode-temoignages.json";
import ScrollReveal from "./ScrollReveal";

/** Témoignages d'apprenantes WomanCode : photo, parcours, citation et réseaux. Une carte par personne, alternées clair / sombre. */
export default function WomanCodeStories() {
  return (
    <section id="temoignages-womancode" aria-labelledby="wc-stories-title" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-plum/60 sm:text-sm">( {data.eyebrow} )</p>
          <h2 id="wc-stories-title" className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Elles ont <span className="grad-text">changé</span> de trajectoire
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-plum/75">{data.intro}</p>
        </ScrollReveal>

        <ul className="space-y-8 sm:space-y-12">
          {data.items.map((p, i) => {
            const dark = i % 2 === 1;
            return (
              <li key={p.name}>
                <ScrollReveal>
                  <article className={`grid overflow-hidden rounded-[2rem] shadow-xl lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] ${dark ? "bg-plum text-blush" : "bg-white text-plum ring-1 ring-plum/10"}`}>
                    <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                     <div className="relative h-[24rem] sm:h-[30rem] lg:sticky lg:top-24 lg:h-[34rem]">
                      <Image
                        src={p.photo}
                        alt={p.photoAlt}
                        fill
                        sizes="(min-width: 1024px) 40vw, 100vw"
                        style={{ objectPosition: p.photoPos }}
                        className="object-cover"
                      />
                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum/70 via-transparent to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                        <p className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{p.name}</p>
                        <p className="mt-1 text-sm font-semibold text-gold sm:text-base">{p.role}</p>
                      </div>
                     </div>
                    </div>

                    <div className="p-7 sm:p-10 lg:p-12">
                      <p className={`text-xs font-bold uppercase tracking-[0.18em] ${dark ? "text-gold" : "text-rose-deep"}`}>{p.program}</p>
                      <h3 className="mt-3 font-display text-2xl font-extrabold leading-tight sm:text-3xl">{p.title}</h3>
                      <p className={`mt-4 leading-relaxed ${dark ? "text-blush/85" : "text-plum/80"}`}>{p.story}</p>

                      <blockquote className={`mt-6 border-l-4 py-1 pl-5 font-display text-lg italic leading-relaxed sm:text-xl ${dark ? "border-gold" : "border-rose-deep"}`}>
                        « {p.quote} »
                      </blockquote>
                      <p className={`mt-5 font-semibold leading-relaxed ${dark ? "text-gold" : "text-rose-deep"}`}>{p.closing}</p>

                      {p.links.length > 0 && (
                        <div className="mt-6">
                          <p className={`mb-2 text-xs font-bold uppercase tracking-[0.18em] ${dark ? "text-blush/60" : "text-plum/60"}`}>Retrouvez-la sur les réseaux</p>
                          <ul className="flex flex-wrap gap-2">
                            {p.links.map((l) => (
                              <li key={l.href}>
                                <a
                                  href={l.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`${l.label} de ${p.name} (nouvel onglet)`}
                                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${dark ? "border-blush/40 hover:bg-blush hover:text-plum" : "border-plum/25 hover:bg-plum hover:text-blush"}`}
                                >
                                  {l.label} <span aria-hidden="true">↗</span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </article>
                </ScrollReveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
