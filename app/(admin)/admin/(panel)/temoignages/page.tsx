import { Fragment } from "react";
import ActionForm, { Submit } from "@/components/admin/ActionForm";
import { btnDangerCls, btnGhostCls, inputCls, thumbUrl } from "@/components/admin/styles";
import Icon from "@/components/admin/Icon";
import { paginate, pageHref } from "@/components/admin/paginate";
import { Avatar, Card, EmptyState, FilterTabs, PageHeader, Pagination, Pill, cardCls } from "@/components/admin/ui";
import { deleteTestimonial, saveTestimonial, setTestimonialVisibility } from "@/server/actions/content";
import { requireAdmin } from "@/server/auth/session";
import { listTestimonials, type TestimonialRow } from "@/server/services/testimonials";

export const metadata = { title: "Témoignages" };

type Filter = "all" | "attente" | "publie" | "masque";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "attente", label: "À examiner" },
  { id: "publie", label: "Publiés" },
  { id: "masque", label: "Masqués" },
];

const L = "block text-sm font-semibold";
const DATE_FR = (d: Date) => d.toLocaleString("fr-FR", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " (UTC)";

/** Note en étoiles (lecture seule). */
function StarRow({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      <span className="sr-only">{value} sur 5</span>
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon key={n} name="star" className={`h-4 w-4 ${n <= value ? "text-gold" : "text-plum/15"}`} />
      ))}
    </span>
  );
}

/** Champs communs au formulaire d'ajout et de modification (chaque champ est enveloppé dans son label). */
function Fields({ r }: { r?: TestimonialRow }) {
  const p = `t${r?.id ?? "new"}`; // préfixe : les identifiants restent uniques d'un formulaire à l'autre
  return (
    <>
      {r && <input type="hidden" name="id" value={r.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={L}>
          <span className="mb-1.5 block">Nom</span>
          <input name="nom" required maxLength={120} defaultValue={r?.nom} className={inputCls} />
        </label>
        <label className={L}>
          <span className="mb-1.5 block">Organisation / fonction</span>
          <input name="organisation" maxLength={150} defaultValue={r?.organisation} placeholder="Ex. : Directrice, ONG Femmes & Tech" className={inputCls} />
        </label>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Note</legend>
        {/* Étoiles : ordre inversé dans le DOM pour colorer toutes les étoiles jusqu'à la note choisie (CSS seul) */}
        <div className="inline-flex flex-row-reverse justify-end gap-1 rounded-2xl bg-blush/60 px-3 py-2 text-plum/15 [&>input:checked~label]:text-gold [&>input:focus-visible+label]:outline [&>input:focus-visible+label]:outline-2 [&>input:focus-visible+label]:outline-rose-deep [&>label:hover]:text-gold [&>label:hover~label]:text-gold">
          {[5, 4, 3, 2, 1].map((n) => (
            <Fragment key={n}>
              <input type="radio" name="rating" id={`${p}-r${n}`} value={n} defaultChecked={n === (r?.rating ?? 5)} className="sr-only" />
              <label htmlFor={`${p}-r${n}`} className="cursor-pointer rounded-md transition-transform hover:scale-110" title={`${n} sur 5`}>
                <Icon name="star" className="h-8 w-8" />
                <span className="sr-only">{n} sur 5</span>
              </label>
            </Fragment>
          ))}
        </div>
      </fieldset>
      <label className={L}>
        <span className="mb-1.5 block">
          Témoignage <span className="font-normal text-plum/50">(10 caractères minimum)</span>
        </span>
        <textarea name="texte" required rows={4} maxLength={1500} defaultValue={r?.texte} className={inputCls} />
      </label>
      <div>
        <span className="mb-1.5 block text-sm font-semibold">
          Photo <span className="font-normal text-plum/50">(facultatif)</span>
        </span>
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-blush/50 p-3">
          <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-white ring-1 ring-plum/10">
            {r?.photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- aperçu dans l'admin
              <img src={thumbUrl(r.photo, 128)} alt="" className="h-full w-full object-cover" />
            ) : (
              <Icon name="image" className="h-6 w-6 text-plum/25" />
            )}
          </span>
          <div className="grid min-w-0 flex-1 gap-1.5">
            <input
              type="file"
              name="photo__file"
              accept="image/*,.heic,.heif,.avif"
              aria-label="Photo : choisir une image"
              className="block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-rose-deep file:px-4 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-plum"
            />
            <span className="text-xs text-plum/50">Tous formats d&apos;image · 20 Mo max{r?.photo ? " · laissez vide pour garder la photo actuelle" : " · sans photo, l'avis s'affiche avec l'initiale"}</span>
            {r?.photo && (
              <label className="flex items-center gap-2 text-xs font-semibold text-plum/60">
                <input type="checkbox" name="photo__remove" className="h-3.5 w-3.5 accent-rose-deep" /> Retirer la photo
              </label>
            )}
          </div>
        </div>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
        <input type="checkbox" name="publie" defaultChecked={r ? r.publie : true} className="h-4 w-4 accent-rose-deep" /> Visible sur le site
      </label>
    </>
  );
}

export default async function TestimonialsAdmin({ searchParams }: { searchParams: Promise<{ type?: string; page?: string }> }) {
  const s = await requireAdmin();
  const sp = await searchParams;
  const type = sp.type;
  const filter = FILTERS.find((f) => f.id === type)?.id ?? "all";
  const all = await listTestimonials();
  const count: Record<Filter, number> = { all: all.length, attente: all.filter((r) => r.enAttente).length, publie: all.filter((r) => r.publie).length, masque: all.filter((r) => !r.publie && !r.enAttente).length };
  const filtered = all.filter((r) => (filter === "all" ? true : filter === "attente" ? r.enAttente : filter === "publie" ? r.publie : !r.publie && !r.enAttente));
  const pg = paginate(filtered, sp.page, 10);
  const rows = pg.items;
  const avg = all.length ? (all.reduce((t, r) => t + r.rating, 0) / all.length).toFixed(1).replace(".", ",") : null;

  return (
    <>
      <PageHeader
        icon="quote"
        eyebrow="Contenu du site"
        title="Témoignages"
        description="Les témoignages ajoutés ici apparaissent avant ceux déjà présents sur le site (accueil et page Avis). Un témoignage retiré n'est plus affiché mais reste conservé."
        aside={
          <>
            {count.attente > 0 && <Pill tone="rose" icon="clock">{count.attente} à examiner</Pill>}
            <Pill tone="green" icon="eye">{count.publie} publié{count.publie > 1 ? "s" : ""}</Pill>
            {avg && <Pill tone="rose" icon="star">{avg} / 5</Pill>}
          </>
        }
      />

      <Card id="t-add" title="Ajouter un témoignage" icon="plus">
        <ActionForm action={saveTestimonial} csrf={s.csrf}>
          <Fields />
          <div>
            <Submit>
              <Icon name="plus" className="h-4 w-4" /> Ajouter le témoignage
            </Submit>
          </div>
        </ActionForm>
      </Card>

      <div className="mt-10">
        <FilterTabs label="Filtrer les témoignages" items={FILTERS.map((f) => ({ ...f, count: count[f.id] }))} active={filter} href={(id) => pageHref("/admin/temoignages", { type: id === "all" ? undefined : id }, 1)} />
      </div>

      {rows.length ? (
        <ul className="mt-5 grid gap-4">
          {rows.map((r) => (
            <li key={r.id} className={`${cardCls} overflow-hidden`}>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-start gap-4 p-5 [&::-webkit-details-marker]:hidden">
                  <Avatar name={r.nom} muted={!r.publie} photo={r.photo ? thumbUrl(r.photo, 128) : undefined} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-display text-lg font-extrabold group-hover:text-rose-deep">{r.nom}</span>
                      <StarRow value={r.rating} />
                      {r.enAttente ? <Pill tone="rose" icon="clock">À examiner</Pill> : r.publie ? <Pill tone="green" icon="eye">Publié</Pill> : <Pill tone="amber" icon="eyeOff">Masqué</Pill>}
                      {r.consentAt && <Pill tone="green" icon="shieldCheck">Consentement donné</Pill>}
                    </span>
                    {r.organisation && <span className="block text-sm text-plum/55">{r.organisation}</span>}
                    <span className="mt-1 block text-xs text-plum/50">
                      {r.consentAt ? `✓ ${r.nom} a accepté la publication de son avis (nom, fonction et photo éventuelle) le ${DATE_FR(r.consentAt)}.` : "Ajouté par l'administratrice : pas de consentement en ligne enregistré."}
                    </span>
                    <span className="mt-2 block line-clamp-2 text-[0.95rem] italic leading-relaxed text-plum/75 group-open:hidden">« {r.texte} »</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blush px-3 py-1.5 text-sm font-bold text-rose-deep">
                    <Icon name="edit" className="h-4 w-4" />
                    <span className="group-open:hidden">Modifier</span>
                    <span className="hidden group-open:inline">Fermer</span>
                  </span>
                </summary>
                <div className="grid gap-4 border-t border-plum/10 p-5">
                  <ActionForm action={saveTestimonial} csrf={s.csrf}>
                    <Fields r={r} />
                    <div>
                      <Submit>
                        <Icon name="check" className="h-4 w-4" /> Enregistrer les modifications
                      </Submit>
                    </div>
                  </ActionForm>
                </div>
              </details>
              {/* Actions toujours visibles : retirer / republier, supprimer */}
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-plum/10 bg-blush/50 px-5 py-3">
                <ActionForm action={setTestimonialVisibility} csrf={s.csrf} className="contents">
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="publie" value={r.publie ? "0" : "1"} />
                  <Submit className={btnGhostCls}>
                    <Icon name={r.publie ? "eyeOff" : "eye"} className="h-4 w-4" /> {r.publie ? "Retirer du site" : r.enAttente ? "Publier sur le site" : "Republier"}
                  </Submit>
                </ActionForm>
                <ActionForm action={deleteTestimonial} csrf={s.csrf} confirm={`Supprimer définitivement le témoignage de ${r.nom} ?`} className="contents">
                  <input type="hidden" name="id" value={r.id} />
                  <Submit className={btnDangerCls}>
                    <Icon name="trash" className="h-4 w-4" /> Supprimer
                  </Submit>
                </ActionForm>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5">
          <EmptyState icon="quote" title={all.length ? "Rien dans cette vue" : "Aucun témoignage pour l'instant"}>
            {all.length ? "Essayez un autre filtre." : "Ajoutez le premier avec le formulaire ci-dessus."}
          </EmptyState>
        </div>
      )}

      <Pagination page={pg.page} pages={pg.pages} href={(p) => pageHref("/admin/temoignages", { type: filter === "all" ? undefined : filter }, p)} label="Pages des témoignages" />
    </>
  );
}
