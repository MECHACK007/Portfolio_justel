/** Titre H1 dont chaque mot monte depuis un masque (CSS pur, transform uniquement). */
export default function AnimatedName({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <h1 className={className}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <span className="word" style={{ "--d": `${i * 0.15}s` } as React.CSSProperties}>
            {word}
          </span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </h1>
  );
}
