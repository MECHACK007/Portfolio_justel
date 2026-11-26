import data from "@/data/techmakers.json";
import ScrollReveal from "./ScrollReveal";

/** Google Women Techmakers : bloc court avec badge et rôle d'ambassadrice. */
export default function Techmakers() {
  return (
    <section id="techmakers" aria-labelledby="techmakers-title" className="scroll-mt-20 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ScrollReveal className="grid items-center gap-8 rounded-[2rem] bg-plum p-8 text-blush sm:p-12 lg:grid-cols-[auto_1fr_auto] lg:gap-12">
          {/* Badge */}
          <div
            aria-hidden="true"
            className="mx-auto grid h-28 w-28 place-items-center rounded-full border border-gold/60 text-center sm:h-32 sm:w-32"
          >
            <span className="font-display text-sm leading-tight text-gold">
              WOMEN
              <br />
              TECHMAKERS
              <br />
              <span className="text-[0.65rem] tracking-[0.2em] text-blush/70">{data.badge.toUpperCase()}</span>
            </span>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-rose-soft">{data.eyebrow}</p>
            <h2 id="techmakers-title" className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
              {data.title}
            </h2>
            <p className="mt-2 text-sm font-medium text-gold">{data.role}</p>
            <p className="mt-4 max-w-2xl leading-relaxed text-blush/80">{data.text}</p>
          </div>

          <a
            href={data.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn bg-blush text-plum hover:bg-petal"
          >
            {data.cta} <span aria-hidden="true">↗</span>
          </a>
        </ScrollReveal>
      </div>
    </section>
  );
}
