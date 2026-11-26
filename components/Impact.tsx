import data from "@/data/impact.json";
import Section from "./Section";
import ScrollReveal from "./ScrollReveal";

/** Impact et engagement : cartes simples. */
export default function Impact() {
  return (
    <Section id="impact" eyebrow={data.eyebrow} title={data.title}>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {data.items.map((it, i) => (
          <li key={it.title}>
            <ScrollReveal delay={i * 0.08} className="h-full">
              <article className="flex h-full flex-col rounded-3xl bg-petal/50 p-6 ring-1 ring-rose-soft/40 transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-deep">{it.tag}</p>
                <h3 className="mt-4 font-display text-2xl font-semibold leading-snug">{it.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-plum/80">{it.text}</p>
              </article>
            </ScrollReveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
