"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Feedback } from "./ActionForm";
import { btnCls, inputCls } from "./styles";
import Icon from "./Icon";
import { GALLERY_CATEGORIES } from "@/shared/gallery";

const MAX = 20 * 1024 * 1024;

/** Envoi de photos (20 Mo max chacune, tous formats d'image) vers /api/admin/upload ; le serveur recompresse et nettoie les métadonnées. */
export default function UploadForm({ csrf }: { csrf: string }) {
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [names, setNames] = useState<string[]>([]);
  const [drag, setDrag] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const files = (fd.getAll("files") as File[]).filter((f) => f.size > 0);
    if (!files.length) return setMsg({ error: "Choisissez au moins une photo." });
    if (files.length > 5) return setMsg({ error: "5 photos maximum par envoi." });
    if (files.some((f) => f.size > MAX)) return setMsg({ error: "Une photo dépasse 20 Mo." });
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const j = (await res.json().catch(() => ({}))) as { added?: number; errors?: string[]; error?: string };
      if (!res.ok && !j.added) throw new Error(j.errors?.[0] ?? j.error ?? "Échec de l'envoi.");
      setMsg({ ok: `${j.added} photo${(j.added ?? 0) > 1 ? "s" : ""} ajoutée${(j.added ?? 0) > 1 ? "s" : ""}.${j.errors?.length ? " " + j.errors.join(" ") : ""}` });
      ref.current?.reset();
      setNames([]);
      router.refresh();
    } catch (err) {
      setMsg({ error: err instanceof Error ? err.message : "Échec de l'envoi." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form ref={ref} onSubmit={onSubmit} className="grid gap-4">
      <input type="hidden" name="csrf" value={csrf} />
      {/* Zone de dépôt : le champ fichier recouvre toute la zone (clic ou glisser-déposer) */}
      <label
        onDragEnter={() => setDrag(true)}
        onDragLeave={() => setDrag(false)}
        onDrop={() => setDrag(false)}
        className={`relative grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors focus-within:border-rose-deep ${
          drag ? "border-rose-deep bg-rose-deep/5" : "border-plum/15 bg-blush/40 hover:border-rose-deep/60 hover:bg-rose-deep/5"
        }`}
      >
        <input
          name="files"
          type="file"
          multiple
          accept="image/*,.heic,.heif,.avif,.svg"
          onChange={(e) => setNames(Array.from(e.currentTarget.files ?? []).map((f) => f.name))}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
        <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-deep text-white shadow-md shadow-rose-deep/30">
          <Icon name="upload" />
        </span>
        <span className="mt-3 font-semibold">{names.length ? `${names.length} photo${names.length > 1 ? "s" : ""} sélectionnée${names.length > 1 ? "s" : ""}` : "Cliquez ou glissez vos photos ici"}</span>
        <span className="mt-1 text-xs text-plum/55">{names.length ? names.join(", ") : "Tous formats d'image (JPEG, PNG, HEIC d'iPhone, WebP…) · 20 Mo max · 5 photos par envoi"}</span>
      </label>
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <div>
          <label htmlFor="up-leg" className="mb-1.5 block text-sm font-semibold">
            Légende <span className="font-normal text-plum/50">(facultative)</span>
          </label>
          <input id="up-leg" name="legende" maxLength={300} placeholder="Ex. : Forum Africain du Numérique 2025" className={inputCls} />
        </div>
        <div>
          <label htmlFor="up-cat" className="mb-1.5 block text-sm font-semibold">Catégorie</label>
          <select id="up-cat" name="categorie" defaultValue={GALLERY_CATEGORIES[0]?.id} className={inputCls}>
            {GALLERY_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
            <option value="">Sans catégorie</option>
          </select>
        </div>
      </div>
      <Feedback state={msg} />
      <div>
        <button type="submit" disabled={busy} className={btnCls}>
          {busy ? (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 animate-spin" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 12a9 9 0 1 1-6.2-8.6" strokeLinecap="round" />
            </svg>
          ) : (
            <Icon name="upload" className="h-4 w-4" />
          )}
          {busy ? "Envoi en cours…" : "Ajouter les photos"}
        </button>
      </div>
    </form>
  );
}
