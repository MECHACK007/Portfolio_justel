import Image from "next/image";
import ActionForm, { Submit } from "./ActionForm";
import EditDialog from "./EditDialog";
import Icon from "./Icon";
import { btnCls, iconBtnCls, inputCls, thumbUrl } from "./styles";
import { cardCls } from "./ui";
import { deleteGalleryItem, moveGalleryItem, setGalleryVisibility, updateGalleryItem } from "@/server/actions/content";
import type { GalleryRow } from "@/server/services/gallery";
import { GALLERY_CATEGORIES } from "@/shared/gallery";
import { parseVideoUrl, youtubeThumb } from "@/shared/video";

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return "lien";
  }
};

/** Miniature YouTube si disponible, sinon pastille « lecture » avec le nom du site (Vimeo, Facebook). */
function VideoThumb({ url }: { url: string }) {
  const yt = parseVideoUrl(url)?.youtubeId;
  return (
    <div className="absolute inset-0 grid place-items-center bg-plum text-blush">
      {yt && <Image src={youtubeThumb(yt)} alt="" fill sizes="(min-width: 1280px) 18vw, (min-width: 640px) 30vw, 50vw" className="object-cover" />}
      <div className="relative text-center">
        <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-rose-deep text-white shadow-lg shadow-black/30">
          <Icon name="play" className="ml-0.5 h-4 w-4" />
        </span>
        {!yt && <span className="mt-1.5 block text-[0.7rem] font-semibold text-blush/70">{host(url)}</span>}
      </div>
    </div>
  );
}

/**
 * Grille de la galerie (admin) : cartes de même hauteur (image 4:3 recadrée), légende, rangée d'icônes
 * (déplacer, masquer/afficher, modifier dans une fenêtre, supprimer). Aucune donnée chargée ici.
 */
export default function GalleryGrid({ items, allIds, csrf, reorder }: { items: GalleryRow[]; allIds: number[]; csrf: string; reorder: boolean }) {
  const label = "mb-1.5 block text-sm font-semibold";
  return (
    <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((it) => {
        const pos = allIds.indexOf(it.id);
        const cat = GALLERY_CATEGORIES.find((c) => c.id === it.categorie)?.label;
        const title = it.legende || (it.type === "photo" ? "Photo sans légende" : "Vidéo sans titre");
        return (
          <li key={it.id} className={`${cardCls} group overflow-hidden !rounded-2xl`}>
            <div className="relative aspect-[4/3] overflow-hidden bg-plum/10">
              {/* Image grisée si l'élément est masqué ; les pastilles restent nettes */}
              <div className={`absolute inset-0 ${it.publie ? "" : "opacity-55 grayscale"}`}>
                {it.type === "photo" ? (
                  // eslint-disable-next-line @next/next/no-img-element -- vignette optimisée (/_next/image), pas l'original
                  <img
                    src={thumbUrl(`/media/${it.url}`, 384)}
                    alt={it.legende || "Photo"}
                    style={it.position ? { objectPosition: it.position } : undefined}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <VideoThumb url={it.url} />
                )}
              </div>
              <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[0.7rem] font-bold text-plum shadow">
                <Icon name={it.type === "photo" ? "image" : "video"} className="h-3 w-3 text-rose-deep" />
                {it.type === "photo" ? (cat ?? "Photo") : "Vidéo"}
              </span>
              {!it.publie && (
                <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[0.7rem] font-bold text-amber-900 shadow">
                  <Icon name="eyeOff" className="h-3 w-3" /> Masqué
                </span>
              )}
            </div>

            <div className="p-3">
              <p className={`truncate text-sm font-semibold ${it.legende ? "" : "italic text-plum/40"}`} title={title}>
                {title}
              </p>
              <div className="mt-2.5 flex items-center justify-between gap-1">
                <div className="flex gap-1">
                  {reorder &&
                    (["up", "down"] as const).map((dir) => (
                      <ActionForm key={dir} action={moveGalleryItem} csrf={csrf} className="contents">
                        <input type="hidden" name="id" value={it.id} />
                        <input type="hidden" name="dir" value={dir} />
                        <button
                          type="submit"
                          className={iconBtnCls}
                          aria-label={dir === "up" ? "Avancer" : "Reculer"}
                          title={dir === "up" ? "Avancer" : "Reculer"}
                          disabled={(dir === "up" && pos === 0) || (dir === "down" && pos === allIds.length - 1)}
                        >
                          <Icon name={dir === "up" ? "arrowLeft" : "arrowRight"} className="h-3.5 w-3.5" />
                        </button>
                      </ActionForm>
                    ))}
                </div>
                <div className="flex gap-1">
                  <ActionForm action={setGalleryVisibility} csrf={csrf} className="contents">
                    <input type="hidden" name="id" value={it.id} />
                    <input type="hidden" name="publie" value={it.publie ? "0" : "1"} />
                    <Submit className={iconBtnCls}>
                      <Icon name={it.publie ? "eye" : "eyeOff"} className="h-3.5 w-3.5" />
                      <span className="sr-only">{it.publie ? "Masquer sur le site" : "Afficher sur le site"}</span>
                    </Submit>
                  </ActionForm>

                  <EditDialog title={it.type === "photo" ? "Modifier la photo" : "Modifier la vidéo"}>
                    <ActionForm action={updateGalleryItem} csrf={csrf}>
                      <input type="hidden" name="id" value={it.id} />
                      <input type="hidden" name="publie" value={it.publie ? "on" : ""} />
                      <div>
                        <label htmlFor={`leg-${it.id}`} className={label}>{it.type === "photo" ? "Légende" : "Titre"}</label>
                        <input id={`leg-${it.id}`} name="legende" defaultValue={it.legende} maxLength={300} className={inputCls} />
                      </div>
                      {it.type === "photo" && (
                        <div>
                          <label htmlFor={`cat-${it.id}`} className={label}>Catégorie</label>
                          <select id={`cat-${it.id}`} name="categorie" defaultValue={it.categorie ?? ""} className={inputCls}>
                            {GALLERY_CATEGORIES.map((c) => (
                              <option key={c.id} value={c.id}>{c.label}</option>
                            ))}
                            <option value="">Sans catégorie</option>
                          </select>
                        </div>
                      )}
                      <div>
                        <Submit className={`${btnCls} w-full`}>
                          <Icon name="check" className="h-4 w-4" /> Enregistrer
                        </Submit>
                      </div>
                    </ActionForm>
                  </EditDialog>

                  <ActionForm action={deleteGalleryItem} csrf={csrf} className="contents" confirm="Supprimer définitivement cet élément ?">
                    <input type="hidden" name="id" value={it.id} />
                    <Submit className={`${iconBtnCls} !text-red-600 hover:!ring-red-300`}>
                      <Icon name="trash" className="h-3.5 w-3.5" />
                      <span className="sr-only">Supprimer</span>
                    </Submit>
                  </ActionForm>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
