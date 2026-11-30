import ActionForm, { Submit } from "@/components/admin/ActionForm";
import GalleryGrid from "@/components/admin/GalleryGrid";
import Icon from "@/components/admin/Icon";
import UploadForm from "@/components/admin/UploadForm";
import { inputCls } from "@/components/admin/styles";
import { Card, EmptyState, FilterTabs, PageHeader, Pagination, Pill } from "@/components/admin/ui";
import { addVideo } from "@/server/actions/content";
import { requireAdmin } from "@/server/auth/session";
import { listGalleryItems } from "@/server/services/gallery";

export const metadata = { title: "Galerie" };

/** Éléments affichés par page. */
const PER_PAGE = 20;

type Filter = "all" | "photo" | "video" | "masque";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "photo", label: "Photos" },
  { id: "video", label: "Vidéos" },
  { id: "masque", label: "Masqués" },
];

export default async function GalleryAdmin({ searchParams }: { searchParams: Promise<{ type?: string; page?: string }> }) {
  const s = await requireAdmin();
  const sp = await searchParams;
  const filter = FILTERS.find((f) => f.id === sp.type)?.id ?? "all";
  const all = await listGalleryItems();
  const count: Record<Filter, number> = {
    all: all.length,
    photo: all.filter((i) => i.type === "photo").length,
    video: all.filter((i) => i.type === "video").length,
    masque: all.filter((i) => !i.publie).length,
  };
  const filtered = all.filter((i) => (filter === "all" ? true : filter === "masque" ? !i.publie : i.type === filter));
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const items = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const reorder = filter === "all"; // l'ordre ne se change que dans la vue complète

  const url = (f: Filter, p = 1) => {
    const q = new URLSearchParams();
    if (f !== "all") q.set("type", f);
    if (p > 1) q.set("page", String(p));
    const qs = q.toString();
    return `/admin/galerie${qs ? `?${qs}` : ""}`;
  };
  const label = "mb-1.5 block text-sm font-semibold";

  return (
    <>
      <PageHeader
        icon="image"
        eyebrow="Contenu du site"
        title="Galerie"
        description="Toutes les photos et vidéos du site. Chaque modification est publiée immédiatement."
        aside={
          <>
            <Pill tone="rose" icon="image">{count.photo} photo{count.photo > 1 ? "s" : ""}</Pill>
            <Pill tone="plum" icon="video">{count.video} vidéo{count.video > 1 ? "s" : ""}</Pill>
          </>
        }
      />

      {/* Ajout */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card id="g-photos" title="Ajouter des photos" icon="upload" description="Compressées automatiquement pour un site rapide (données GPS supprimées).">
          <UploadForm csrf={s.csrf} />
        </Card>
        <Card id="g-video" title="Ajouter une vidéo" icon="video" description="Un lien suffit : aucune vidéo n'est téléversée sur le site.">
          <ActionForm action={addVideo} csrf={s.csrf}>
            <div>
              <label htmlFor="v-url" className={label}>Lien YouTube, Vimeo ou Facebook</label>
              <div className="relative">
                <Icon name="link" className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-plum/40" />
                <input id="v-url" name="url" type="url" required placeholder="https://www.youtube.com/watch?v=…" className={`${inputCls} pl-11`} />
              </div>
            </div>
            <div>
              <label htmlFor="v-leg" className={label}>Titre</label>
              <input id="v-leg" name="legende" maxLength={300} placeholder="Ex. : Keynote — Women Techmakers" className={inputCls} />
            </div>
            <div>
              <Submit>
                <Icon name="plus" className="h-4 w-4" /> Ajouter la vidéo
              </Submit>
            </div>
          </ActionForm>
        </Card>
      </div>

      {/* Filtres */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <FilterTabs label="Filtrer la galerie" items={FILTERS.map((f) => ({ ...f, count: count[f.id] }))} active={filter} href={(id) => url(id)} />
        <p className="flex items-center gap-1.5 text-xs text-plum/55">
          {filtered.length > 0 && (
            <>
              {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} sur {filtered.length}
            </>
          )}
          {!reorder && filtered.length > 1 && (
            <>
              <span aria-hidden="true">·</span> <Icon name="info" className="h-3.5 w-3.5" /> l&apos;ordre se change dans « Tous »
            </>
          )}
        </p>
      </div>

      {/* Cartes : même hauteur pour toutes (image en 4:3 recadrée), légende, rangée d'icônes */}
      {items.length ? (
        <GalleryGrid items={items} allIds={all.map((x) => x.id)} csrf={s.csrf} reorder={reorder} />
      ) : (
        <div className="mt-5">
          <EmptyState icon="image" title={all.length ? "Rien dans cette vue" : "La galerie est vide"}>
            {all.length ? "Essayez un autre filtre." : "Ajoutez vos premières photos ou un lien vidéo avec les formulaires ci-dessus."}
          </EmptyState>
        </div>
      )}

      <Pagination page={page} pages={pages} href={(p) => url(filter, p)} label="Pages de la galerie" />
    </>
  );
}
