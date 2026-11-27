import ScrollReveal from "./ScrollReveal";

/** Mot le plus long de l'intitulé, utilisé comme filigrane géant derrière le titre. */
export function ghostWord(label: string) {
  return label
    .split(/[\s'’,&]+/)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)[0];
}

/**
 * En-tête de section « affiche » : intitulé en écriture manuscrite (accent), grand titre en capitales,
 * texte d'introduction, et mot géant en filigrane derrière.
 * `align="left"` pour les sections en deux colonnes.
 */
export default function SectionHead({
  id,
  eyebrow,
  title,
  intro,
  align = "center",
  ghost,
  tone = "light",
  compact = false,
  className = "",
}: {
  id?: string;
  eyebrow: string;
  title: string;
  intro?: string;
  align?: "center" | "left";
  ghost?: string;
  tone?: "light" | "dark";
  /** Titre plus petit, pour les intitulés longs (phrases). */
  compact?: boolean;
  className?: string;
}) {
  const center = align === "center";
  const dark = tone === "dark";
  return (
    <ScrollReveal className={`relative ${center ? "mx-auto text-center" : ""} mb-12 max-w-5xl sm:mb-16 ${className}`}>
      <span
        aria-hidden="true"
        className={`ghost absolute -top-6 whitespace-nowrap text-[clamp(5rem,15vw,11rem)] ${center ? "left-1/2 -translate-x-1/2" : "-left-2"} ${dark ? "!text-white/[0.05]" : ""}`}
      >
        {ghost ?? ghostWord(eyebrow)}
      </span>
      <p className={`relative font-script text-3xl font-bold leading-none sm:text-4xl ${dark ? "text-gold" : "text-rose-deep"}`}>{eyebrow}</p>
      <h2 id={id} className={`relative mt-3 font-display leading-[1.08] ${compact ? "text-xl sm:text-3xl lg:text-4xl" : "text-4xl leading-[1.05] sm:text-5xl lg:text-6xl"}`}>
        {title}
      </h2>
      {intro && <p className={`relative mt-5 text-lg leading-relaxed ${center ? "mx-auto max-w-2xl" : "max-w-2xl"} ${dark ? "text-blush/75" : "text-plum/70"}`}>{intro}</p>}
    </ScrollReveal>
  );
}
