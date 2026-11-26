/**
 * Apparition douce du hero (opacity + translateY), en CSS pur : elle démarre
 * dès le premier affichage, calée sur la fin du preloader (variable --base),
 * sans attendre le JavaScript.
 */
export default function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={`reveal ${className}`} style={{ "--d": `${delay}s` } as React.CSSProperties}>
      {children}
    </div>
  );
}
