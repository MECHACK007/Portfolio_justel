import { notFound } from "next/navigation";
import ActionForm, { Submit } from "@/components/admin/ActionForm";
import Icon from "@/components/admin/Icon";
import SectionFields from "@/components/admin/SectionFields";
import { btnDangerCls, btnGhostCls, thumbUrl } from "@/components/admin/styles";
import { paginate, pageHref } from "@/components/admin/paginate";
import { Card, EmptyState, PageHeader, Pagination, Pill, cardCls } from "@/components/admin/ui";
import { deleteSectionItem, moveSectionItem, saveSectionItem, toggleSectionItem } from "@/server/actions/sections";
import { requireAdmin } from "@/server/auth/session";
import { listSectionRows } from "@/server/services/sections";
import { itemTitle, SECTIONS, sectionById } from "@/shared/sections";

export function generateStaticParams() {
  return SECTIONS.map((s) => ({ section: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  return { title: sectionById((await params).section)?.label ?? "Rubrique" };
}

/** Page générique d'une rubrique : formulaire construit à partir du schéma (shared/sections.ts). */
export default async function SectionAdmin({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ page?: string }> }) {
  const s = await requireAdmin();
  const def = sectionById((await params).section);
  if (!def) notFound();
  const rows = await listSectionRows(def.id);
  const pg = paginate(rows, (await searchParams).page, 20);
  const visible = rows.filter((r) => r.publie).length;
  const imageKey = def.fields.find((f) => f.type === "image" || f.type === "images")?.key;
  const thumb = (raw: unknown) => {
    const v = Array.isArray(raw) ? raw[0] : raw;
    return typeof v === "string" && v ? (v.startsWith("/") ? v : `${def.imageBase ?? "/"}${v}`) : null;
  };

  // Champs communs à tous les formulaires d'action d'un élément
  const ids = (id: number) => (
    <>
      <input type="hidden" name="section" value={def.id} />
      <input type="hidden" name="id" value={id} />
    </>
  );

  return (
    <>
      <PageHeader
        icon={def.icon}
        eyebrow="Rubriques du site"
        title={def.label}
        description={def.description}
        back={{ href: "/admin/rubriques", label: "Toutes les rubriques" }}
        aside={
          <>
            <Pill tone="green" icon="eye">{visible} visible{visible > 1 ? "s" : ""}</Pill>
            <a href={def.publicHref} target="_blank" rel="noopener noreferrer" className={btnGhostCls}>
              <Icon name="external" className="h-4 w-4" /> Voir sur le site
            </a>
          </>
        }
      />

      {rows.length === 0 && (
        <p className="mb-6 flex items-start gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
          <Icon name="info" className="mt-0.5 h-4 w-4" />
          Cette rubrique n&apos;est pas encore dans la base : le site affiche le contenu d&apos;origine. Lancez « npm run import-content » pour l&apos;importer, ou ajoutez un premier élément (il remplacera alors le contenu d&apos;origine).
        </p>
      )}

      <Card id="add" title={`Ajouter ${def.item}`} icon="plus">
        <details className="group">
          <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-full bg-rose-deep px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-rose-deep/25 hover:bg-plum [&::-webkit-details-marker]:hidden">
            <Icon name="plus" className="h-4 w-4" />
            <span className="group-open:hidden">Ouvrir le formulaire</span>
            <span className="hidden group-open:inline">Fermer le formulaire</span>
          </summary>
          <ActionForm action={saveSectionItem} csrf={s.csrf} className="mt-5 grid gap-4">
            <SectionFields def={def} />
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
              <input type="checkbox" name="publie" defaultChecked className="h-4 w-4 accent-rose-deep" /> Visible sur le site
            </label>
            <div>
              <Submit>
                <Icon name="plus" className="h-4 w-4" /> Ajouter
              </Submit>
            </div>
          </ActionForm>
        </details>
      </Card>

      {rows.length ? (
        <ol className="mt-8 grid gap-4">
          {pg.items.map((r, k) => {
            const i = pg.offset + k; // position dans la rubrique entière
            const sub = def.subtitleKey ? String(r.data[def.subtitleKey] ?? "") : "";
            return (
              <li key={r.id} className={`${cardCls} overflow-hidden`}>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-start gap-4 p-5 [&::-webkit-details-marker]:hidden">
                    {imageKey ? (
                      <span className="grid h-14 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-blush ring-1 ring-plum/10">
                        {thumb(r.data[imageKey]) ? (
                          // eslint-disable-next-line @next/next/no-img-element -- vignette dans l'admin
                          <img src={thumbUrl(thumb(r.data[imageKey])!, 256)} alt="" className={`h-full w-full object-contain ${r.publie ? "" : "opacity-50 grayscale"}`} loading="lazy" />
                        ) : (
                          <Icon name="image" className="h-5 w-5 text-plum/25" />
                        )}
                      </span>
                    ) : (
                      <span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display font-extrabold ${r.publie ? "bg-rose-deep/10 text-rose-deep" : "bg-plum/5 text-plum/35"}`}>
                        {i + 1}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className={`font-display text-lg font-extrabold group-hover:text-rose-deep ${def.scalar ? "line-clamp-2 text-base" : ""}`}>{itemTitle(def, r.data)}</span>
                        {!r.publie && <Pill tone="amber" icon="eyeOff">Masqué</Pill>}
                      </span>
                      {sub && <span className="mt-0.5 block line-clamp-1 text-sm text-plum/55">{sub}</span>}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blush px-3 py-1.5 text-sm font-bold text-rose-deep">
                      <Icon name="edit" className="h-4 w-4" />
                      <span className="group-open:hidden">Modifier</span>
                      <span className="hidden group-open:inline">Fermer</span>
                    </span>
                  </summary>
                  <div className="border-t border-plum/10 p-5">
                    <ActionForm action={saveSectionItem} csrf={s.csrf}>
                      <SectionFields def={def} data={r.data} itemId={r.id} />
                      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                        <input type="checkbox" name="publie" defaultChecked={r.publie} className="h-4 w-4 accent-rose-deep" /> Visible sur le site
                      </label>
                      <div>
                        <Submit>
                          <Icon name="check" className="h-4 w-4" /> Enregistrer les modifications
                        </Submit>
                      </div>
                    </ActionForm>
                  </div>
                </details>

                {/* Actions toujours visibles */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-plum/10 bg-blush/50 px-5 py-3">
                  <div className="flex gap-2">
                    {(["up", "down"] as const).map((dir) => (
                      <ActionForm key={dir} action={moveSectionItem} csrf={s.csrf} className="contents">
                        {ids(r.id)}
                        <input type="hidden" name="dir" value={dir} />
                        <button
                          type="submit"
                          className={`${btnGhostCls} h-9 w-9 !px-0`}
                          aria-label={dir === "up" ? "Monter" : "Descendre"}
                          title={dir === "up" ? "Monter" : "Descendre"}
                          disabled={(dir === "up" && i === 0) || (dir === "down" && i === rows.length - 1)}
                        >
                          <Icon name={dir === "up" ? "arrowLeft" : "arrowRight"} className="h-4 w-4 rotate-90" />
                        </button>
                      </ActionForm>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <ActionForm action={toggleSectionItem} csrf={s.csrf} className="contents">
                      {ids(r.id)}
                      <input type="hidden" name="publie" value={r.publie ? "0" : "1"} />
                      <Submit className={btnGhostCls}>
                        <Icon name={r.publie ? "eyeOff" : "eye"} className="h-4 w-4" /> {r.publie ? "Masquer" : "Publier"}
                      </Submit>
                    </ActionForm>
                    <ActionForm action={deleteSectionItem} csrf={s.csrf} className="contents" confirm={`Supprimer définitivement « ${itemTitle(def, r.data).slice(0, 60)} » ?`}>
                      {ids(r.id)}
                      <Submit className={btnDangerCls}>
                        <Icon name="trash" className="h-4 w-4" /> Supprimer
                      </Submit>
                    </ActionForm>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="mt-8">
          <EmptyState icon={def.icon} title="Aucun élément dans la base">
            Le site affiche pour l&apos;instant le contenu d&apos;origine de cette rubrique.
          </EmptyState>
        </div>
      )}

      <Pagination page={pg.page} pages={pg.pages} href={(p) => pageHref(`/admin/rubriques/${def.id}`, {}, p)} label={`Pages : ${def.label}`} />
    </>
  );
}
