import Link from "next/link";
import Icon from "@/components/admin/Icon";
import { paginate, pageHref } from "@/components/admin/paginate";
import { Avatar, EmptyState, FilterTabs, PageHeader, Pagination, Pill, cardCls, type PillTone } from "@/components/admin/ui";
import { requireAdmin } from "@/server/auth/session";
import { listCvRequests, STATUT_LABEL } from "@/server/services/cv-requests";

export const metadata = { title: "Demandes de CV" };

const TZ = "Africa/Brazzaville";
type Filter = "all" | "en_attente" | "autorisee" | "refusee" | "revoquee";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Toutes" },
  { id: "en_attente", label: "En attente" },
  { id: "autorisee", label: "Autorisées" },
  { id: "refusee", label: "Refusées" },
  { id: "revoquee", label: "Révoquées" },
];
const TONE: Record<Exclude<Filter, "all">, PillTone> = { en_attente: "amber", autorisee: "green", refusee: "red", revoquee: "plum" };
const ICON = { en_attente: "clock", autorisee: "checkCircle", refusee: "xCircle", revoquee: "xCircle" } as const;

const fmt = (d: Date) => d.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ });

export default async function CvAdmin({ searchParams }: { searchParams: Promise<{ statut?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const statut = sp.statut;
  const filter = FILTERS.find((f) => f.id === statut)?.id ?? "all";
  const all = await listCvRequests();
  const count: Record<Filter, number> = {
    all: all.length,
    en_attente: all.filter((r) => r.statut === "en_attente").length,
    autorisee: all.filter((r) => r.statut === "autorisee").length,
    refusee: all.filter((r) => r.statut === "refusee").length,
    revoquee: all.filter((r) => r.statut === "revoquee").length,
  };
  const downloads = all.filter((r) => r.utiliseLe).length;
  const pg = paginate(filter === "all" ? all : all.filter((r) => r.statut === filter), sp.page, 15);
  const rows = pg.items;

  return (
    <>
      <PageHeader
        icon="file"
        eyebrow="Demandes"
        title="Demandes de CV"
        description="Le CV n'est pas public. Chaque visiteur fait une demande : si vous l'autorisez, il reçoit par email un lien personnel, valable 48 h et utilisable une seule fois."
        aside={
          <>
            {count.en_attente > 0 && <Pill tone="amber" icon="clock">{count.en_attente} à traiter</Pill>}
            <Pill tone="plum" icon="download">{downloads} téléchargement{downloads > 1 ? "s" : ""}</Pill>
          </>
        }
      />

      <FilterTabs label="Filtrer les demandes" items={FILTERS.map((f) => ({ ...f, count: count[f.id] }))} active={filter} href={(id) => pageHref("/admin/cv", { statut: id === "all" ? undefined : id }, 1)} />

      {rows.length ? (
        <ul className="mt-5 grid gap-3">
          {rows.map((r) => (
            <li key={r.id}>
              <Link
                href={`/admin/cv/${r.id}`}
                className={`${cardCls} group relative flex items-start gap-4 overflow-hidden p-5 transition-all hover:-translate-y-0.5 hover:ring-rose-deep/40`}
              >
                {r.statut === "en_attente" && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-amber-400" />}
                <Avatar name={r.nom} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-display text-lg font-extrabold group-hover:text-rose-deep">{r.nom}</span>
                    <Pill tone={TONE[r.statut]} icon={ICON[r.statut]}>{STATUT_LABEL[r.statut]}</Pill>
                    {r.utiliseLe && <Pill tone="dark" icon="download">CV téléchargé</Pill>}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-plum/55">
                    <span className="inline-flex items-center gap-1"><Icon name="mail" className="h-4 w-4" /> {r.email}</span>
                    {r.organisation && <span className="inline-flex items-center gap-1"><Icon name="building" className="h-4 w-4" /> {r.organisation}</span>}
                  </span>
                  <span className="mt-2 block line-clamp-2 text-sm italic text-plum/75">« {r.motif} »</span>
                </span>
                <span className="hidden shrink-0 flex-col items-end gap-3 text-xs text-plum/50 sm:flex">
                  <span className="inline-flex items-center gap-1"><Icon name="clock" className="h-3.5 w-3.5" /> {fmt(r.createdAt)}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blush px-3 py-1.5 text-sm font-bold text-rose-deep transition-colors group-hover:bg-rose-deep group-hover:text-white">
                    Examiner <Icon name="arrowRight" className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5">
          <EmptyState icon="inbox" title={all.length ? "Rien dans cette vue" : "Aucune demande pour l'instant"}>
            {all.length ? "Essayez un autre filtre." : "Elles apparaîtront ici quand un visiteur demandera votre CV depuis le site."}
          </EmptyState>
        </div>
      )}

      <Pagination page={pg.page} pages={pg.pages} href={(p) => pageHref("/admin/cv", { statut: filter === "all" ? undefined : filter }, p)} label="Pages des demandes" />
    </>
  );
}
