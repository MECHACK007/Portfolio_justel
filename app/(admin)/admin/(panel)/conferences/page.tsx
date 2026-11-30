import ActionForm, { Submit } from "@/components/admin/ActionForm";
import { btnDangerCls, btnGhostCls, inputCls, thumbUrl } from "@/components/admin/styles";
import Icon from "@/components/admin/Icon";
import { paginate, pageHref } from "@/components/admin/paginate";
import { Card, EmptyState, PageHeader, Pagination, Pill, cardCls } from "@/components/admin/ui";
import { deleteConference, saveConference } from "@/server/actions/content";
import { requireAdmin } from "@/server/auth/session";
import { listConferences, type ConferenceRow } from "@/server/services/conferences";
import { listSectionRows, sectionCounts } from "@/server/services/sections";
import { SECTIONS } from "@/shared/sections";
import Link from "next/link";

export const metadata = { title: "Conférences" };

const L = "block text-sm font-semibold";
const DAY = (d: Date) => d.toLocaleDateString("fr-FR", { day: "2-digit", timeZone: "UTC" });
const MON = (d: Date) => d.toLocaleDateString("fr-FR", { month: "short", timeZone: "UTC" }).replace(".", "");

/** Champs communs au formulaire d'ajout et de modification (chaque champ est enveloppé dans son label). */
function Fields({ c }: { c?: ConferenceRow }) {
  return (
    <>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={L}>
          <span className="mb-1.5 block">Événement</span>
          <input name="evenement" required maxLength={200} defaultValue={c?.evenement} placeholder="Nom de la conférence" className={inputCls} />
        </label>
        <label className={L}>
          <span className="mb-1.5 block">Date</span>
          <input name="date" type="date" required defaultValue={c?.date.toISOString().slice(0, 10)} className={inputCls} />
        </label>
        <label className={L}>
          <span className="mb-1.5 block">Ville</span>
          <input name="ville" required maxLength={100} defaultValue={c?.ville} placeholder="Brazzaville" className={inputCls} />
        </label>
        <label className={L}>
          <span className="mb-1.5 block">Pays</span>
          <input name="pays" required maxLength={100} defaultValue={c?.pays} placeholder="Congo" className={inputCls} />
        </label>
        <label className={L}>
          <span className="mb-1.5 block">Thème</span>
          <input name="theme" maxLength={300} defaultValue={c?.theme} placeholder="Sujet de l'intervention" className={inputCls} />
        </label>
        <label className={L}>
          <span className="mb-1.5 block">Rôle</span>
          <input name="role" maxLength={150} defaultValue={c?.role} placeholder="Conférencière, panéliste…" className={inputCls} />
        </label>
      </div>
    </>
  );
}

export default async function ConferencesAdmin({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const s = await requireAdmin();
  const [rows, counts, albumRows] = await Promise.all([listConferences(), sectionCounts(), listSectionRows("albums").catch(() => [])]); // conférences : de la plus récente à la plus ancienne
  const related = SECTIONS.filter((x) => x.group === "Conférences" && x.id !== "albums");
  const photoList = (d: Record<string, unknown>) => (Array.isArray(d.photos) ? d.photos.filter((p): p is string => typeof p === "string") : []);
  const totalPhotos = albumRows.reduce((n, a) => n + photoList(a.data).length, 0);

  const years = new Map<number, ConferenceRow[]>();
  const pg = paginate(rows, (await searchParams).page, 10);
  for (const c of pg.items) {
    const y = c.date.getUTCFullYear();
    years.set(y, [...(years.get(y) ?? []), c]);
  }
  const countries = new Set(rows.map((r) => r.pays.trim().toLowerCase())).size;

  return (
    <>
      <PageHeader
        icon="mic"
        eyebrow="Contenu du site"
        title="Conférences"
        description="Les conférences ajoutées ici apparaissent avant celles déjà présentes sur le site, sur l'accueil et sur la page Conférences & formations."
        aside={
          <>
            <Pill tone="rose" icon="mic">{rows.length} conférence{rows.length > 1 ? "s" : ""}</Pill>
            <Pill tone="plum" icon="globe">{countries} pays</Pill>
          </>
        }
      />

      {/* Albums photo : « Conférences & médias en images » (cartes empilées sur le site) */}
      <Card
        id="c-albums"
        title="Albums photo — Conférences & médias"
        icon="image"
        description="Les photos des conférences et des médias, présentées en albums sur l'accueil et sur la page Conférences & formations."
        className="mb-6"
      >
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Pill tone="rose" icon="image">{albumRows.length} album{albumRows.length > 1 ? "s" : ""}</Pill>
          <Pill tone="plum" icon="image">{totalPhotos} photo{totalPhotos > 1 ? "s" : ""}</Pill>
          <span className="ml-auto flex flex-wrap gap-2">
            <Link href="/admin/rubriques/albums" className={btnGhostCls}>
              <Icon name="edit" className="h-4 w-4" /> Gérer les albums
            </Link>
            <Link href="/admin/rubriques/albums" className="btn btn-primary !px-5 !py-2.5 text-sm">
              <Icon name="plus" className="h-4 w-4" /> Ajouter un album
            </Link>
          </span>
        </div>
        {albumRows.length ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {albumRows.map((a) => {
              const photos = photoList(a.data);
              return (
                <li key={a.id}>
                  <Link href="/admin/rubriques/albums" className="group block overflow-hidden rounded-2xl bg-blush/60 ring-1 ring-plum/10 transition-all hover:-translate-y-0.5 hover:ring-rose-deep/40">
                    <span className="relative block aspect-[4/3] bg-plum/10">
                      {photos[0] && (
                        // eslint-disable-next-line @next/next/no-img-element -- vignette dans l'admin
                        <img src={thumbUrl(photos[0], 384)} alt="" loading="lazy" className={`h-full w-full object-cover ${a.publie ? "" : "opacity-50 grayscale"}`} />
                      )}
                      <span className="absolute bottom-2 right-2 rounded-full bg-plum/80 px-2.5 py-1 text-xs font-bold text-white">{photos.length} photo{photos.length > 1 ? "s" : ""}</span>
                      {!a.publie && <span className="absolute left-2 top-2 rounded-full bg-gold px-2.5 py-1 text-[0.65rem] font-extrabold uppercase text-plum">Masqué</span>}
                    </span>
                    <span className="block p-3 text-sm font-bold leading-snug group-hover:text-rose-deep">{String(a.data.title ?? "Album")}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-plum/60">Aucun album pour l&apos;instant. Cliquez sur « Ajouter un album » pour créer le premier.</p>
        )}
      </Card>

      {/* Le reste de la partie Conférences du site (thèmes, institutions, carte) */}
      <Card id="c-related" title="Partie Conférences du site" icon="globe" description="Thèmes, institutions et lieux de la carte : modifiables ici aussi." className="mb-6">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {related.map((x) => (
            <li key={x.id}>
              <Link href={`/admin/rubriques/${x.id}`} className="group flex h-full items-center gap-3 rounded-2xl bg-blush/60 p-4 transition-colors hover:bg-rose-deep hover:text-white">
                <Icon name={x.icon} className="h-5 w-5 text-rose-deep group-hover:text-white" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-2xl font-extrabold leading-none">{counts.find((c) => c.id === x.id)?.total ?? 0}</span>
                  <span className="mt-1 block text-sm font-semibold text-plum/65 group-hover:text-white/85">{x.label}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <Card id="c-add" title="Ajouter une conférence datée" icon="plus" description="Une intervention précise (date, lieu, rôle) : elle s'affiche dans « Dernières interventions ».">
        <ActionForm action={saveConference} csrf={s.csrf}>
          <Fields />
          <div>
            <Submit>
              <Icon name="plus" className="h-4 w-4" /> Ajouter la conférence
            </Submit>
          </div>
        </ActionForm>
      </Card>

      {rows.length === 0 ? (
        <div className="mt-10">
          <EmptyState icon="mic" title="Aucune conférence pour l'instant">Utilisez le formulaire ci-dessus pour ajouter votre première intervention.</EmptyState>
        </div>
      ) : (
        [...years.entries()].map(([year, list]) => (
          <section key={year} className="mt-10" aria-labelledby={`y-${year}`}>
            <h2 id={`y-${year}`} className="mb-4 flex items-center gap-3 font-display text-2xl font-extrabold normal-case tracking-normal">
              <span className="text-rose-deep">{year}</span>
              <span className="h-px flex-1 bg-plum/10" aria-hidden="true" />
              <span className="text-sm font-semibold text-plum/45">
                {list.length} intervention{list.length > 1 ? "s" : ""}
              </span>
            </h2>
            <ul className="grid gap-4">
              {list.map((c) => (
                <li key={c.id}>
                  <details className={`${cardCls} group open:ring-rose-deep/40`}>
                    <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-5 gap-y-3 p-5 [&::-webkit-details-marker]:hidden">
                      {/* Date façon calendrier */}
                      <span aria-hidden="true" className="grid w-16 shrink-0 overflow-hidden rounded-2xl text-center ring-1 ring-plum/10">
                        <span className="bg-rose-deep py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-white">{MON(c.date)}</span>
                        <span className="bg-white py-1 font-display text-2xl font-extrabold leading-none">{DAY(c.date)}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-lg font-extrabold group-hover:text-rose-deep">{c.evenement}</span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-plum/60">
                          <span className="inline-flex items-center gap-1">
                            <Icon name="pin" className="h-4 w-4" /> {c.ville}, {c.pays}
                          </span>
                          {c.theme && <span className="truncate">{c.theme}</span>}
                        </span>
                      </span>
                      {c.role && <Pill tone="rose">{c.role}</Pill>}
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3 py-1.5 text-sm font-bold text-rose-deep">
                        <Icon name="edit" className="h-4 w-4" />
                        <span className="group-open:hidden">Modifier</span>
                        <span className="hidden group-open:inline">Fermer</span>
                      </span>
                    </summary>
                    <div className="grid gap-4 border-t border-plum/10 p-5">
                      <ActionForm action={saveConference} csrf={s.csrf}>
                        <Fields c={c} />
                        <div>
                          <Submit>
                            <Icon name="check" className="h-4 w-4" /> Enregistrer les modifications
                          </Submit>
                        </div>
                      </ActionForm>
                      <ActionForm action={deleteConference} csrf={s.csrf} confirm={`Supprimer « ${c.evenement} » ?`} className="flex">
                        <input type="hidden" name="id" value={c.id} />
                        <Submit className={btnDangerCls}>
                          <Icon name="trash" className="h-4 w-4" /> Supprimer cette conférence
                        </Submit>
                      </ActionForm>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <Pagination page={pg.page} pages={pg.pages} href={(p) => pageHref("/admin/conferences", {}, p)} label="Pages des conférences" />
    </>
  );
}
