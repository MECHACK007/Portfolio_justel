import data from "@/data/expertise.json";
import Section from "./Section";
import ScrollReveal from "./ScrollReveal";

/** Domaines d'expertise : 8 cartes numérotées avec halo au survol (CSS pur). */
export default function Expertise() {
  return (
    <Section id="expertise" eyebrow={data.eyebrow} title={data.title} className="bg-gradient-to-b from-blush via-petal/40 to-blush">
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {data.items.map((it, i) => (
          <li key={it.title}>
            <ScrollReveal delay={(i % 4) * 0.07} className="h-full">
              <article className="group relative h-full overflow-hidden rounded-3xl border border-rose-soft/50 bg-blush p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-rose-deep/15">
                {/* Halo qui apparaît au survol */}
                <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-rose-soft/50 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                <span className="relative font-display text-5xl font-semibold leading-none text-rose-deep/20 transition-colors duration-300 group-hover:text-rose-deep">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="relative mt-5 font-display text-xl font-semibold leading-snug">{it.title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-plum/75">{it.text}</p>
              </article>
            </ScrollReveal>
          </li>
        ))}
      </ul>

      <ScrollReveal className="mt-10">
        <p className="flex flex-wrap items-center gap-3 text-sm">
          <span className="font-semibold uppercase tracking-widest text-plum/60">{data.alsoTitle}</span>
          {data.also.map((a) => (
            <span key={a} className="rounded-full border border-rose-soft bg-blush px-4 py-1.5 font-medium">{a}</span>
          ))}
        </p>
      </ScrollReveal>
    </Section>
  );
}
