/**
 * Classement en barres horizontales (une seule teinte : on compare des quantités, pas des catégories).
 * La barre est derrière le libellé, la valeur reste dans la couleur du texte ; infobulle native au survol.
 */
export default function BarList({
  items,
  unit,
  empty = "Pas encore de données.",
}: {
  items: { label: string; value: number; hint?: string }[];
  unit: string;
  empty?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const total = items.reduce((t, i) => t + i.value, 0);
  if (!items.length || total === 0) return <p className="py-6 text-center text-sm text-plum/50">{empty}</p>;
  return (
    <ul className="grid gap-1.5">
      {items.map((it) => (
        <li key={it.label} title={`${it.label} : ${it.value} ${unit}${it.hint ? ` · ${it.hint}` : ""}`} className="relative flex items-center gap-3 overflow-hidden rounded-xl px-3 py-2 text-sm">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 rounded-r-[4px] bg-rose-deep/12" style={{ width: `${Math.max(2, (it.value / max) * 100)}%` }} />
          <span className="relative min-w-0 flex-1 truncate font-semibold">{it.label}</span>
          <span className="relative shrink-0 text-plum/50">{Math.round((it.value / total) * 100)} %</span>
          <span className="relative w-10 shrink-0 text-right font-bold">{it.value}</span>
        </li>
      ))}
    </ul>
  );
}
