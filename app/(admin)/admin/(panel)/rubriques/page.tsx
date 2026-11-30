import Link from "next/link";
import Icon from "@/components/admin/Icon";
import { PageHeader, Pill, cardCls } from "@/components/admin/ui";
import { requireAdmin } from "@/server/auth/session";
import { sectionCounts } from "@/server/services/sections";
import { SECTIONS } from "@/shared/sections";

export const metadata = { title: "Rubriques du site" };

export default async function SectionsIndex() {
  await requireAdmin();
  const counts = await sectionCounts();
  return (
    <>
      <PageHeader
        icon="layers"
        eyebrow="Contenu du site"
        title="Rubriques du site"
        description="Tout le contenu du site se modifie ici, sans toucher au code."
      />
      {[...new Set(SECTIONS.map((x) => x.group ?? "Contenu du site"))].map((group) => (
      <section key={group} aria-labelledby={`g-${group.replace(/\W+/g, "-")}`} className="mb-10">
      <h2 id={`g-${group.replace(/\W+/g, "-")}`} className="mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-plum/45">
        {group}
        <span aria-hidden="true" className="h-px flex-1 bg-plum/10" />
      </h2>
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {SECTIONS.filter((x) => (x.group ?? "Contenu du site") === group).map((s) => {
          const c = counts.find((x) => x.id === s.id);
          return (
            <li key={s.id}>
              <Link href={`/admin/rubriques/${s.id}`} className={`${cardCls} group flex h-full flex-col p-5 transition-all hover:-translate-y-0.5 hover:ring-rose-deep/40`}>
                <span className="flex items-center justify-between">
                  <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-2xl bg-rose-deep/10 text-rose-deep transition-colors group-hover:bg-rose-deep group-hover:text-white">
                    <Icon name={s.icon} />
                  </span>
                  <span className="font-display text-3xl font-extrabold">{c?.total ?? 0}</span>
                </span>
                <span className="mt-4 font-display text-lg font-extrabold group-hover:text-rose-deep">{s.label}</span>
                <span className="mt-1 flex-1 text-sm text-plum/60">{s.description}</span>
                <span className="mt-4 flex flex-wrap items-center gap-2">
                  {c && !c.imported && <Pill tone="amber" icon="info">Non importée</Pill>}
                  {c && c.hidden > 0 && <Pill tone="plum" icon="eyeOff">{c.hidden} masqué{c.hidden > 1 ? "s" : ""}</Pill>}
                  <span className="ml-auto inline-flex items-center gap-1 text-sm font-bold text-rose-deep">
                    Gérer <Icon name="arrowRight" className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      </section>
      ))}
    </>
  );
}
