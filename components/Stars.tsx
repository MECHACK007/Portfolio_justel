/** Note en étoiles (lecture seule), accessible : le texte masqué donne la note. */
export default function Stars({ value, className = "" }: { value: number; className?: string }) {
  const v = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <span className={`relative inline-flex gap-0.5 text-gold ${className}`}>
      <span className="sr-only">{v} sur 5</span>
      <span aria-hidden="true">{"★".repeat(v)}<span className="text-plum/20">{"★".repeat(5 - v)}</span></span>
    </span>
  );
}
