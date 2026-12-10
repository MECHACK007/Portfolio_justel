import Link from "next/link";
import Icon, { type IconName } from "./Icon";

/**
 * Briques d'interface de l'espace admin : un seul endroit pour le style (couleurs et formes du site),
 * afin que toutes les pages se ressemblent. Composants serveur, sans état.
 */

export const cardCls = "rounded-3xl bg-white shadow-[0_12px_40px_-20px_rgba(27,21,32,0.22)] ring-1 ring-plum/5";

/** Pastille carrée arrondie contenant une icône. */
export function IconBadge({ name, tone = "rose", size = "md" }: { name: IconName; tone?: "rose" | "plum" | "amber" | "green" | "light"; size?: "sm" | "md" | "lg" }) {
  const tones = {
    rose: "bg-rose-deep/10 text-rose-deep",
    plum: "bg-plum text-blush",
    amber: "bg-amber-100 text-amber-800",
    green: "bg-green-100 text-green-800",
    light: "bg-blush/15 text-blush",
  };
  const sizes = { sm: "h-9 w-9 rounded-xl", md: "h-11 w-11 rounded-2xl", lg: "h-14 w-14 rounded-2xl" };
  const icon = { sm: "h-[18px] w-[18px]", md: "h-5 w-5", lg: "h-7 w-7" };
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center ${sizes[size]} ${tones[tone]}`}>
      <Icon name={name} className={icon[size]} />
    </span>
  );
}

/** En-tête de page : icône, surtitre, titre, description, et zone libre à droite (compteurs, boutons). */
export function PageHeader({
  icon,
  eyebrow,
  title,
  description,
  aside,
  back,
}: {
  icon: IconName;
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  aside?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-8">
      {back && (
        <Link href={back.href} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-plum/60 transition-colors hover:text-rose-deep">
          <Icon name="arrowLeft" className="h-4 w-4" /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-4">
          <IconBadge name={icon} size="lg" />
          <div>
            {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.22em] text-rose-deep">{eyebrow}</p>}
            <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h1>
            {description && <p className="mt-1.5 max-w-2xl text-[0.95rem] leading-relaxed text-plum/65">{description}</p>}
          </div>
        </div>
        {aside && <div className="flex flex-wrap items-center gap-2">{aside}</div>}
      </div>
    </header>
  );
}

/** Carte de contenu avec titre (et icône) facultatif, et action à droite du titre. */
export function Card({
  title,
  icon,
  description,
  action,
  children,
  className = "",
  id,
}: {
  title?: string;
  icon?: IconName;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const hid = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={hid} className={`${cardCls} p-5 sm:p-6 ${className}`}>
      {title && (
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            {icon && <IconBadge name={icon} size="sm" />}
            <div className="min-w-0 flex-1">
              <h2 id={hid} className="font-display text-lg font-extrabold normal-case leading-tight tracking-normal">{title}</h2>
              {description && <p className="mt-0.5 text-sm text-plum/60">{description}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** État vide : icône, message, et éventuellement une action. */
export function EmptyState({ icon, title, children }: { icon: IconName; title: string; children?: React.ReactNode }) {
  return (
    <div className="grid place-items-center rounded-3xl border-2 border-dashed border-plum/15 px-6 py-12 text-center">
      <IconBadge name={icon} size="lg" />
      <p className="mt-4 font-display text-lg font-extrabold">{title}</p>
      {children && <p className="mt-1 max-w-md text-sm text-plum/60">{children}</p>}
    </div>
  );
}

/** Étiquette de statut. */
const PILL = {
  amber: "bg-amber-100 text-amber-900",
  green: "bg-green-100 text-green-900",
  red: "bg-red-100 text-red-900",
  plum: "bg-plum/10 text-plum",
  dark: "bg-plum text-white",
  rose: "bg-rose-deep/10 text-rose-deep",
} as const;
export type PillTone = keyof typeof PILL;
export function Pill({ tone, icon, children }: { tone: PillTone; icon?: IconName; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${PILL[tone]}`}>
      {icon && <Icon name={icon} className="h-3.5 w-3.5" />}
      {children}
    </span>
  );
}

/** Onglets de filtre (liens), avec compteur. */
export function FilterTabs<T extends string>({ label, items, active, href }: { label: string; items: { id: T; label: string; count: number }[]; active: T; href: (id: T) => string }) {
  return (
    <nav aria-label={label} className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap [&>a:last-child:nth-child(odd)]:col-span-2 sm:[&>a:last-child:nth-child(odd)]:col-span-1">
      {items.map((f) => {
        const on = f.id === active;
        return (
          <Link
            key={f.id}
            href={href(f.id)}
            aria-current={on ? "page" : undefined}
            className={`inline-flex items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors sm:justify-start sm:py-2 ${
              on ? "bg-plum text-blush shadow-md shadow-plum/20" : "bg-white text-plum/75 ring-1 ring-plum/10 hover:text-rose-deep hover:ring-rose-deep/40"
            }`}
          >
            {f.label}
            <span className={`grid min-w-5 place-items-center rounded-full px-1.5 text-xs font-bold ${on ? "bg-blush/15 text-gold" : "bg-plum/5 text-plum/50"}`}>{f.count}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Initiales d'un nom (avatar). */
export const initials = (nom: string) =>
  nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

export function Avatar({ name, muted = false, photo }: { name: string; muted?: boolean; photo?: string }) {
  if (photo)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- miniature de l'admin
      <img src={photo} alt="" className={`h-12 w-12 shrink-0 rounded-2xl object-cover ${muted ? "opacity-60 grayscale" : ""}`} />
    );
  return (
    <span
      aria-hidden="true"
      className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl font-display text-lg font-extrabold text-white ${muted ? "bg-plum/25" : "bg-gradient-to-br from-rose-deep to-plum"}`}
    >
      {initials(name)}
    </span>
  );
}

/** Pagination (liens) : précédente / numéros (avec « … ») / suivante. */
export function Pagination({ page, pages, href, label = "Pagination" }: { page: number; pages: number; href: (p: number) => string; label?: string }) {
  if (pages <= 1) return null;
  const nums = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const cell = "grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm font-semibold transition-colors";
  return (
    <nav aria-label={label} className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={href(page - 1)} className={`${cell} bg-white ring-1 ring-plum/10 hover:text-rose-deep`} aria-label="Page précédente">
          <Icon name="arrowLeft" className="h-4 w-4" />
        </Link>
      ) : (
        <span className={`${cell} text-plum/25`} aria-hidden="true">
          <Icon name="arrowLeft" className="h-4 w-4" />
        </span>
      )}
      {nums.map((n, i) => (
        <span key={n} className="contents">
          {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-plum/40" aria-hidden="true">…</span>}
          {n === page ? (
            <span aria-current="page" className={`${cell} bg-plum text-blush`}>{n}</span>
          ) : (
            <Link href={href(n)} className={`${cell} bg-white ring-1 ring-plum/10 hover:text-rose-deep`} aria-label={`Page ${n}`}>
              {n}
            </Link>
          )}
        </span>
      ))}
      {page < pages ? (
        <Link href={href(page + 1)} className={`${cell} bg-white ring-1 ring-plum/10 hover:text-rose-deep`} aria-label="Page suivante">
          <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      ) : (
        <span className={`${cell} text-plum/25`} aria-hidden="true">
          <Icon name="arrowRight" className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
