/**
 * Titre H1 dont chaque mot monte depuis un masque (CSS pur, transform uniquement).
 * `accentLast` : le dernier mot est en italique avec un dégradé rose.
 */
export default function AnimatedName({
  text,
  className,
  accentLast = false,
}: {
  text: string;
  className?: string;
  accentLast?: boolean;
}) {
  const words = text.split(" ");
  return (
    <h1 className={className}>
      {words.map((word, i) => {
        const accent = accentLast && i === words.length - 1;
        return (
          <span key={i} className={`inline-block overflow-hidden pb-[0.12em] align-bottom ${accent ? "pr-[0.08em]" : ""}`}>
            <span
              className={`word ${accent ? "bg-gradient-to-r from-[#D6336C] to-[#EE5A8C] bg-clip-text italic text-transparent" : ""}`}
              style={{ "--d": `${i * 0.15}s` } as React.CSSProperties}
            >
              {word}
            </span>
            {i < words.length - 1 && " "}
          </span>
        );
      })}
    </h1>
  );
}
