import Link from "next/link";
import { AudienceBreakdown, AudienceCard, LiveCard, PeriodTabs } from "./AnalyticsSection";
import { auditOf } from "./audit-labels";
import Icon, { type IconName } from "./Icon";
import { Avatar, Card } from "./ui";
import type { AnalyticsReport } from "@/server/services/analytics";
import type { listAudit } from "@/server/services/audit";
import type { CvRequestRow } from "@/server/services/cv-requests";
import type { ContentCount, getDashboardCounts } from "@/server/services/dashboard";

const TZ = "Africa/Brazzaville";
const fmt = (d: Date) => d.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ });

/** Intertitre discret qui sépare les grandes zones de la page. */
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-4 mt-12 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-plum/45">
      {children}
      <span aria-hidden="true" className="h-px flex-1 bg-plum/10" />
    </h2>
  );
}

/** « visible(s) sur le site · 1 masqué » */
function detail(c: ContentCount) {
  return [`visible${c.total > 1 ? "s" : ""} sur le site`, c.hidden ? `${c.hidden} masqué${c.hidden > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ");
}

const linkCls = "inline-flex items-center gap-1 text-sm font-bold text-rose-deep hover:underline";

export type DashboardData = {
  days: number;
  counts: Awaited<ReturnType<typeof getDashboardCounts>>;
  pending: Pick<CvRequestRow, "id" | "nom" | "createdAt">[];
  log: Awaited<ReturnType<typeof listAudit>>;
  audience: AnalyticsReport;
};

/** Affichage du tableau de bord (aucun accès aux données : tout arrive en paramètre). */
export default function DashboardView({ days, counts, pending, log, audience }: DashboardData) {

  const hour = Number(new Date().toLocaleString("fr-FR", { hour: "numeric", hour12: false, timeZone: TZ }));
  const evening = hour >= 18 || hour < 5;
  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: TZ });

  const cp = counts.conferenceParts;
  const content: { label: string; value: ContentCount; href: string; icon: IconName; note?: string }[] = [
    { label: "Photos", value: counts.photos, href: "/admin/galerie?type=photo", icon: "image" },
    { label: "Vidéos", value: counts.videos, href: "/admin/galerie?type=video", icon: "video" },
    {
      label: "Conférences",
      value: counts.conferences,
      href: "/admin/conferences",
      icon: "mic",
      note: `${counts.conferences.total} datée${counts.conferences.total > 1 ? "s" : ""} · ${cp.themes} thèmes · ${cp.lieux} lieux · ${cp.institutions} institutions`,
    },
    { label: "Témoignages", value: counts.testimonials, href: "/admin/temoignages", icon: "quote" },
  ];

  return (
    <>
      {/* En-tête */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-rose-deep">
            <Icon name={evening ? "moon" : "sun"} className="h-4 w-4" /> {today}
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">{evening ? "Bonsoir" : "Bonjour"} !</h1>
          <p className="mt-1 text-plum/60">Voici l&apos;activité de votre site sur les {days} derniers jours.</p>
        </div>
        <PeriodTabs days={days} />
      </header>

      {/* Bloc principal : audience + colonne « en direct / à traiter » */}
      <div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <AudienceCard r={audience} />

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1">
          <LiveCard live={audience.live} />

          <Card
            id="todo"
            title="À traiter"
            icon="inbox"
            action={
              pending.length > 0 ? (
                <span className="grid h-7 min-w-7 place-items-center rounded-full bg-rose-deep px-2 text-sm font-bold text-white">{pending.length}</span>
              ) : undefined
            }
          >
            {pending.length ? (
              <>
                <ul className="-mx-2 grid gap-1">
                  {pending.slice(0, 3).map((r) => (
                    <li key={r.id}>
                      <Link href={`/admin/cv/${r.id}`} className="flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-blush/70">
                        <Avatar name={r.nom} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{r.nom}</span>
                          <span className="block truncate text-xs text-plum/50">Demande de CV · {fmt(r.createdAt)}</span>
                        </span>
                        <Icon name="arrowRight" className="h-4 w-4 text-plum/30" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/admin/cv?statut=en_attente" className={`${linkCls} mt-3`}>
                  Voir les {pending.length} demande{pending.length > 1 ? "s" : ""} <Icon name="arrowRight" className="h-4 w-4" />
                </Link>
              </>
            ) : (
              <p className="flex items-center gap-3 rounded-2xl bg-green-50 p-4 text-sm font-semibold text-green-800">
                <Icon name="checkCircle" /> Tout est à jour, aucune demande en attente.
              </p>
            )}
          </Card>
        </div>
      </div>

      <SectionTitle>Détail de l&apos;audience</SectionTitle>
      <AudienceBreakdown r={audience} />

      <SectionTitle>Votre site</SectionTitle>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card id="content" title="Contenu publié" icon="layers" description="Tout ce que les visiteurs voient, géré depuis cet espace.">
          <ul className="grid gap-2">
            {content.map((c) => (
              <li key={c.label} className="flex items-center gap-4 rounded-2xl bg-blush/60 px-4 py-3">
                <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-rose-deep shadow-sm">
                  <Icon name={c.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <Link href={c.href} className="block font-semibold hover:text-rose-deep">
                    {c.label}
                  </Link>
                  <span className="block truncate text-xs text-plum/50">{c.note ?? detail(c.value)}</span>
                </span>
                <span className="font-display text-2xl font-extrabold" title="Visibles sur le site">{c.value.total}</span>
                <Link
                  href={c.href.split("?")[0]}
                  aria-label={`Ajouter : ${c.label}`}
                  title="Ajouter"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-plum/60 ring-1 ring-plum/10 transition-colors hover:bg-rose-deep hover:text-white hover:ring-rose-deep"
                >
                  <Icon name="plus" className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card
          id="activity"
          title="Activité récente"
          icon="activity"
          action={
            <Link href="/admin/reglages#journal" className={linkCls}>
              Tout voir <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          }
        >
          {log.length ? (
            <ol className="relative grid gap-4">
              <span aria-hidden="true" className="absolute bottom-2 left-[15px] top-2 w-px bg-plum/10" />
              {log.map(({ l }) => {
                const a = auditOf(l.action);
                return (
                  <li key={l.id} className="relative flex items-center gap-3 text-sm">
                    <span aria-hidden="true" className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ring-4 ring-white ${a.warn ? "bg-red-100 text-red-700" : "bg-rose-deep/10 text-rose-deep"}`}>
                      <Icon name={a.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate font-semibold ${a.warn ? "text-red-800" : ""}`}>{a.label}</span>
                      {l.cible && <span className="block truncate text-xs text-plum/45">{l.cible}</span>}
                    </span>
                    <time dateTime={l.createdAt.toISOString()} className="shrink-0 text-xs text-plum/45">
                      {fmt(l.createdAt)}
                    </time>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="text-sm text-plum/60">Aucune activité enregistrée.</p>
          )}
        </Card>
      </div>

      <Card
        id="sections"
        title="Rubriques du site"
        icon="globe"
        className="mt-6"
        action={
          <Link href="/admin/rubriques" className={linkCls}>
            Tout gérer <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        }
      >
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {counts.sections.map((x) => (
            <li key={x.label}>
              <Link href={x.href} className="group flex h-full flex-col rounded-2xl bg-blush/60 p-4 transition-colors hover:bg-rose-deep hover:text-white">
                <span className="font-display text-3xl font-extrabold leading-none">{x.value}</span>
                <span className="mt-1.5 flex items-center gap-1 text-sm font-semibold text-plum/65 group-hover:text-white/85">
                  {x.label}
                  <Icon name="arrowRight" className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
