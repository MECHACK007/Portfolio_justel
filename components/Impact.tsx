import data from "@/data/impact.json";
import ScrollReveal from "./ScrollReveal";

/** Impact et engagement : version compacte (titre court + 4 cartes sobres sur une ligne). */
export default function Impact() {
  return (
    <section id="impact" aria-labelledby="impact-title" className="scroll-mt-20 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ScrollReveal className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-rose-deep">{data.eyebrow}</p>
            <h2 id="impact-title" className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{data.title}</h2>
          </div>
        </ScrollReveal>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((it, i) => (
            <li key={it.title}>
              <ScrollReveal delay={i * 0.06} className="h-full">
                <article className="h-full rounded-2xl border border-rose-soft/40 bg-petal/40 p-5">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-rose-deep">{it.tag}</p>
                  <h3 className="mt-2 font-display text-lg font-semibold leading-snug">{it.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-plum/75">{it.text}</p>
                </article>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
