import Link from "next/link";
import type { AnalyticsReport } from "@/server/services/analytics";
import BarList from "./BarList";
import Icon, { type IconName } from "./Icon";
import { Card, cardCls } from "./ui";
import VisitsChart from "./VisitsChart";

/** Briques « Audience » du tableau de bord (façon Google Analytics). */

const PERIODS = [7, 30, 90] as const;
const nf = (n: number) => n.toLocaleString("fr-FR");

/** Choix de la période (lien : la page est rendue côté serveur). */
export function PeriodTabs({ days }: { days: number }) {
  return (
    <nav aria-label="Période" className="inline-flex rounded-full bg-white p-1 shadow-sm ring-1 ring-plum/10">
      {PERIODS.map((p) => (
        <Link
          key={p}
          href={p === 30 ? "/admin" : `/admin?periode=${p}`}
          scroll={false}
          aria-current={days === p ? "page" : undefined}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${days === p ? "bg-plum text-blush" : "text-plum/60 hover:text-rose-deep"}`}
        >
          {p} jours
        </Link>
      ))}
    </nav>
  );
}

/** Évolution par rapport à la période précédente : flèche + texte (jamais la couleur seule). */
function Delta({ value }: { value: number | null }) {
  if (value === null) return <span className="whitespace-nowrap text-xs font-semibold text-plum/45">nouveau</span>;
  if (value === 0) return <span className="whitespace-nowrap text-xs font-semibold text-plum/45">stable</span>;
  const up = value > 0;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${up ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
      <Icon name={up ? "trendUp" : "trendDown"} className="h-3.5 w-3.5" />
      {up ? "+" : ""}
      {value} %
    </span>
  );
}

/** Grande carte : chiffres clés en bandeau, courbe en dessous. */
export function AudienceCard({ r }: { r: AnalyticsReport }) {
  const kpis: { icon: IconName; label: string; value: string; delta?: number | null }[] = [
    { icon: "users", label: "Visiteurs", value: nf(r.visitors), delta: r.change.visitors },
    { icon: "eye", label: "Pages vues", value: nf(r.pageviews), delta: r.change.pageviews },
    { icon: "layers", label: "Pages / visite", value: r.perVisit.toFixed(1).replace(".", ",") },
  ];
  return (
    <section aria-labelledby="audience-title" className={`${cardCls} overflow-hidden`}>
      <h2 id="audience-title" className="sr-only">Audience des {r.days} derniers jours</h2>
      <dl className="grid grid-cols-3 divide-x divide-plum/10 border-b border-plum/10">
        {kpis.map((k) => (
          <div key={k.label} className="px-4 py-5 sm:px-6">
            <dt className="flex items-center gap-2 text-xs font-semibold text-plum/55 sm:text-sm">
              <Icon name={k.icon} className="hidden h-4 w-4 text-rose-deep sm:block" />
              {k.label}
            </dt>
            <dd className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
              <span className="font-display text-2xl font-extrabold leading-none tracking-tight sm:text-4xl">{k.value}</span>
              {k.delta !== undefined && <Delta value={k.delta} />}
            </dd>
          </div>
        ))}
      </dl>
      <div className="p-5 sm:p-6">
        <VisitsChart data={r.series} />
      </div>
    </section>
  );
}

/** Visiteurs actifs (5 dernières minutes). */
export function LiveCard({ live }: { live: number }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-plum p-6 text-blush shadow-[0_12px_40px_-20px_rgba(27,21,32,0.45)]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-rose-deep/50 blur-3xl" />
      <div aria-hidden="true" className="dots pointer-events-none absolute bottom-4 right-5 h-12 w-20 text-blush/15" />
      <p className="relative flex items-center gap-2 text-sm font-semibold text-blush/70">
        <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-70" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
        </span>
        En ce moment sur le site
      </p>
      <p className="relative mt-3 font-display text-5xl font-extrabold leading-none text-white">{nf(live)}</p>
      <p className="relative mt-2 text-sm text-blush/55">
        visiteur{live > 1 ? "s" : ""} actif{live > 1 ? "s" : ""} · 5 dernières minutes
      </p>
    </div>
  );
}

/** Pages, provenance, appareils. */
export function AudienceBreakdown({ r }: { r: AnalyticsReport }) {
  const devTotal = r.devices.reduce((t, d) => t + d.value, 0);
  const DEV: Record<string, { label: string; icon: IconName }> = {
    ordinateur: { label: "Ordinateur", icon: "monitor" },
    mobile: { label: "Mobile", icon: "phone" },
    tablette: { label: "Tablette", icon: "tablet" },
  };
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card title="Pages les plus vues" icon="file">
        <BarList unit="vues" items={r.pages.map((p) => ({ label: p.label, value: p.value, hint: `${p.visitors} visiteur(s) · ${p.path}` }))} />
      </Card>
      <Card title="Provenance" icon="globe">
        <BarList unit="visiteurs" items={r.sources} />
      </Card>
      <Card title="Appareils" icon="monitor">
        {devTotal ? (
          <ul className="grid gap-4">
            {r.devices.map((d) => {
              const pct = Math.round((d.value / devTotal) * 100);
              return (
                <li key={d.device}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-semibold">
                      <Icon name={DEV[d.device].icon} className="h-4 w-4 text-rose-deep" /> {DEV[d.device].label}
                    </span>
                    <span>
                      <span className="font-bold">{pct} %</span> <span className="text-plum/45">({d.value})</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-plum/8" role="presentation">
                    <div className="h-full rounded-[4px] bg-rose-deep" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-6 text-center text-sm text-plum/50">Pas encore de données.</p>
        )}
      </Card>
    </div>
  );
}
