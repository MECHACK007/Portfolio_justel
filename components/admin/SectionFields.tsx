import Icon from "./Icon";
import PlacePicker from "./PlacePicker";
import { inputCls, thumbUrl } from "./styles";
import { fieldToText, type Field, type SectionDef } from "@/shared/sections";

const L = "block text-sm font-semibold";

/** Aperçu d'une image existante (chemin complet, ou simple nom de fichier + préfixe de la rubrique). */
const imgSrc = (def: SectionDef, v: string) => (v.startsWith("/") ? v : `${def.imageBase ?? "/"}${v}`);

function FieldInput({ def, f, value, p }: { def: SectionDef; f: Field; value: unknown; p: string }) {
  const id = `${p}-${f.key}`;
  const hint = f.hint && (
    <span id={`${id}-hint`} className="mt-1 block text-xs font-normal text-plum/50">
      {f.hint}
    </span>
  );
  const described = f.hint ? { "aria-describedby": `${id}-hint` } : {};
  const label = (
    <span className="mb-1.5 block">
      {f.label} {f.required && <span className="text-rose-deep" aria-hidden="true">*</span>}
    </span>
  );

  if (f.type === "bool") {
    return (
      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold sm:col-span-2">
        <input type="checkbox" name={f.key} defaultChecked={Boolean(value)} className="h-4 w-4 accent-rose-deep" /> {f.label}
      </label>
    );
  }

  if (f.type === "images") {
    const cur = Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
    return (
      <div className="sm:col-span-2">
        <span className={L}>{label}</span>
        <div className="rounded-2xl bg-blush/50 p-3">
          {cur.length > 0 && (
            <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
              {cur.map((src, i) => (
                <li key={src} className="relative">
                  <input type="hidden" name={f.key} value={src} />
                  <span className="block aspect-[4/3] overflow-hidden rounded-xl bg-white ring-1 ring-plum/10">
                    {/* eslint-disable-next-line @next/next/no-img-element -- vignette dans l'admin */}
                    <img src={thumbUrl(imgSrc(def, src), 256)} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </span>
                  {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-gold px-2 py-0.5 text-[0.62rem] font-extrabold uppercase text-plum">Grande</span>}
                  <label className="mt-1 flex items-center gap-1.5 text-[0.7rem] font-semibold text-plum/60">
                    <input type="checkbox" name={`${f.key}__remove`} value={src} className="h-3.5 w-3.5 accent-rose-deep" /> Retirer
                  </label>
                </li>
              ))}
            </ul>
          )}
          <input
            id={id}
            type="file"
            name={`${f.key}__file`}
            multiple
            accept="image/*,.heic,.heif,.avif"
            aria-label={`${f.label} : ajouter des photos`}
            className="block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-rose-deep file:px-4 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-plum"
          />
          <span className="mt-2 block text-xs text-plum/50">
            {cur.length} photo{cur.length > 1 ? "s" : ""} actuelle{cur.length > 1 ? "s" : ""} · tous formats, compressées automatiquement · 25 Mo d&apos;envoi au total par enregistrement
          </span>
        </div>
        {hint}
      </div>
    );
  }

  if (f.type === "image") {
    const cur = typeof value === "string" ? value : "";
    return (
      <div className="sm:col-span-2">
        <span className={L}>{label}</span>
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-blush/50 p-3">
          <span className="grid h-20 w-28 shrink-0 place-items-center overflow-hidden rounded-xl bg-white ring-1 ring-plum/10">
            {cur ? (
              // eslint-disable-next-line @next/next/no-img-element -- aperçu dans l'admin
              <img src={thumbUrl(imgSrc(def, cur), 256)} alt="" className="h-full w-full object-contain" />
            ) : (
              <Icon name="image" className="h-6 w-6 text-plum/25" />
            )}
          </span>
          <div className="grid min-w-0 flex-1 gap-2">
            <input type="hidden" name={f.key} value={cur} />
            <input
              id={id}
              type="file"
              name={`${f.key}__file`}
              accept="image/*,.heic,.heif,.avif,.svg"
              aria-label={`${f.label} : choisir une image`}
              className="block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-rose-deep file:px-4 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-plum"
            />
            <span className="text-xs text-plum/50">Tous formats d&apos;image (JPEG, PNG, HEIC, SVG…) · 20 Mo max{cur ? " · laissez vide pour garder l'image actuelle" : ""}</span>
            {cur && (
              <label className="flex items-center gap-2 text-xs font-semibold text-plum/60">
                <input type="checkbox" name={`${f.key}__remove`} className="h-3.5 w-3.5 accent-rose-deep" /> Retirer l&apos;image
              </label>
            )}
          </div>
        </div>
      </div>
    );
  }

  const text = fieldToText(f, value);
  const multi = ["textarea", "list", "paragraphs", "pairs", "stats"].includes(f.type);
  const rows = f.type === "paragraphs" ? 8 : f.type === "textarea" ? 3 : Math.min(8, Math.max(3, text.split("\n").length + 1));
  return (
    <label className={`${L} ${f.wide || multi ? "sm:col-span-2" : ""}`}>
      {label}
      {multi ? (
        <textarea id={id} name={f.key} rows={rows} defaultValue={text} required={f.required} className={inputCls} {...described} />
      ) : (
        <input id={id} name={f.key} type={f.type === "url" ? "url" : "text"} defaultValue={text} required={f.required} className={inputCls} {...described} />
      )}
      {hint}
    </label>
  );
}

/** Champs d'un élément de rubrique, construits à partir du schéma (shared/sections.ts). */
export default function SectionFields({ def, data, itemId }: { def: SectionDef; data?: Record<string, unknown>; itemId?: number }) {
  const p = `s${def.id}${itemId ?? "new"}`;
  return (
    <>
      <input type="hidden" name="section" value={def.id} />
      {itemId && <input type="hidden" name="id" value={itemId} />}
      <div className="grid gap-4 sm:grid-cols-2">
        {def.fields.map((f) => {
          if (f.auto) return null; // champ technique : rempli automatiquement
          // Rubrique de lieux : pays + ville en listes déroulantes avec recherche, à la place du champ « Ville »
          if (def.place && f.key === "name") return <PlacePicker key="place" mode={def.place} data={data} />;
          if (def.place && f.key === "country") return null;
          return <FieldInput key={f.key} def={def} f={f} value={data?.[f.key]} p={p} />;
        })}
      </div>
    </>
  );
}
