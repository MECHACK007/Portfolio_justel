"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { reviewSchema } from "@/shared/schemas/review";
import { ArrowRight, Check } from "./icons";

type Status = "idle" | "sending" | "success" | "error";
type Errors = Partial<Record<string, string>>;

const field =
  "w-full rounded-2xl border border-rose-soft/70 bg-blush/50 px-4 py-3 text-base outline-none transition-[border-color,background-color,box-shadow] placeholder:text-plum/35 hover:border-rose-deep/40 focus:border-rose-deep focus:bg-white focus:ring-4 focus:ring-rose-deep/10 aria-[invalid=true]:border-red-600";
const label = "mb-1.5 block text-sm font-semibold";
const RATING_LABELS = ["Décevant", "Moyen", "Bien", "Très bien", "Excellent"];
const MAX = 1000;
const MAX_PHOTO = 5 * 1024 * 1024;

/** Formulaire d'avis : note en étoiles, validation zod côté client, envoi vers /api/reviews. */
export default function ReviewForm({
  consentLabel,
  moderation,
  success,
  seeAllLabel,
}: {
  consentLabel: string;
  moderation: string;
  success: string;
  /** Libellé du lien vers la liste des avis (page /avis). */
  seeAllLabel: string;
}) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [length, setLength] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);

  // Libère l'aperçu (URL locale) quand on change de photo, qu'on la retire ou qu'on quitte la page
  const urlRef = useRef("");
  useEffect(() => () => URL.revokeObjectURL(urlRef.current), []);
  function setPhotoFile(file: File | null) {
    URL.revokeObjectURL(urlRef.current);
    urlRef.current = file ? URL.createObjectURL(file) : "";
    setPhoto(file ? { file, url: urlRef.current } : null);
  }

  function pickPhoto(file: File | null) {
    if (file && !(file.type.startsWith("image/") || /\.(heic|heif|avif)$/i.test(file.name))) {
      setErrors((p) => ({ ...p, photo: "Choisissez une image (JPEG, PNG, WebP, HEIC…)." }));
      return setPhotoFile(null);
    }
    if (file && file.size > MAX_PHOTO) {
      setErrors((p) => ({ ...p, photo: "Photo trop lourde (5 Mo maximum)." }));
      return setPhotoFile(null);
    }
    setErrors((p) => {
      const x = { ...p };
      delete x.photo;
      return x;
    });
    setPhotoFile(file);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const raw = {
      name: fd.get("name"),
      role: fd.get("role"),
      rating,
      message: fd.get("message"),
      consent: fd.get("consent") === "on",
      website: fd.get("website"),
    };
    const parsed = reviewSchema.safeParse(raw);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const issue of parsed.error.issues) errs[String(issue.path[0])] ??= issue.message;
      if (!rating) errs.rating = "Choisissez une note de 1 à 5.";
      setErrors(errs);
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      // Multipart : la photo est facultative (absente = avis sans portrait)
      const out = new FormData();
      out.set("name", parsed.data.name);
      out.set("role", parsed.data.role ?? "");
      out.set("rating", String(parsed.data.rating));
      out.set("message", parsed.data.message);
      out.set("consent", "true");
      out.set("website", parsed.data.website ?? "");
      if (photo) out.set("photo", photo.file);
      const res = await fetch("/api/reviews", { method: "POST", body: out });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Erreur d'envoi.");
      setStatus("success");
      form.reset();
      setRating(0);
      setLength(0);
      setPhotoFile(null);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Erreur d'envoi.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="rounded-3xl bg-white p-8 text-center shadow-xl shadow-rose-deep/10 ring-1 ring-rose-soft/40 sm:p-12">
        <span aria-hidden="true" className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-rose-deep text-white shadow-lg shadow-rose-deep/30">
          <Check className="h-8 w-8" />
        </span>
        <p className="mt-6 font-display text-3xl font-extrabold leading-tight">{success}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/avis" className="btn btn-primary">
            {seeAllLabel} <ArrowRight className="h-4 w-4" />
          </Link>
          <button type="button" className="btn btn-ghost" onClick={() => setStatus("idle")}>
            Laisser un autre avis
          </button>
        </div>
      </div>
    );
  }

  const err = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `rv-err-${k}` } : {});
  const msg = (k: string) =>
    errors[k] && (
      <p id={`rv-err-${k}`} role="alert" className="mt-1.5 text-sm font-medium text-red-700">
        {errors[k]}
      </p>
    );
  const shown = hover || rating;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      onChange={(e) => {
        const n = (e.target as unknown as HTMLInputElement).name;
        if (n === "photo") return; // l'erreur de photo est gérée par pickPhoto
        setErrors((prev) => {
          if (!prev[n]) return prev;
          const next = { ...prev };
          delete next[n];
          return next;
        });
      }}
      className="relative grid gap-6 rounded-3xl bg-white p-6 shadow-xl shadow-rose-deep/10 ring-1 ring-rose-soft/40 sm:p-8"
    >
      {/* Honeypot : invisible pour les humains */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Ne pas remplir <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {/* Note */}
      <fieldset>
        <legend className={label}>Votre note</legend>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="cursor-pointer" onMouseEnter={() => setHover(n)}>
                <input
                  type="radio"
                  name="rating"
                  value={n}
                  checked={rating === n}
                  onChange={() => {
                    setRating(n);
                    setErrors((p) => {
                      const x = { ...p };
                      delete x.rating;
                      return x;
                    });
                  }}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`block rounded-lg text-[2.6rem] leading-none transition-transform hover:scale-110 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-rose-deep ${
                    n <= shown ? "text-gold" : "text-plum/15"
                  }`}
                >
                  ★
                </span>
                <span className="sr-only">{n} sur 5</span>
              </label>
            ))}
          </div>
          <span aria-live="polite" className={`text-sm font-semibold ${shown ? "text-rose-deep" : "text-plum/40"}`}>
            {shown ? RATING_LABELS[shown - 1] : "Touchez une étoile"}
          </span>
        </div>
        {msg("rating")}
      </fieldset>

      {/* Identité : les deux champs ont le même gabarit (libellé sur une ligne) */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="rv-name" className={label}>Votre nom</label>
          <input id="rv-name" name="name" autoComplete="name" required placeholder="Prénom Nom" className={field} {...err("name")} />
          {msg("name")}
        </div>
        <div>
          <label htmlFor="rv-role" className={label}>Fonction ou organisation</label>
          <input id="rv-role" name="role" autoComplete="organization-title" placeholder="Facultatif" className={field} {...err("role")} />
          {msg("role")}
        </div>
      </div>

      {/* Avis */}
      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <label htmlFor="rv-message" className="text-sm font-semibold">Votre avis</label>
          <span aria-hidden="true" className={`text-xs tabular-nums ${length > MAX * 0.9 ? "font-semibold text-rose-deep" : "text-plum/45"}`}>
            {length} / {MAX}
          </span>
        </div>
        <textarea
          id="rv-message"
          name="message"
          rows={6}
          required
          maxLength={MAX}
          onChange={(e) => setLength(e.target.value.length)}
          placeholder="Racontez en quelques lignes ce que cette expérience vous a apporté."
          className={`${field} resize-y`}
          {...err("message")}
        />
        {msg("message")}
      </div>

      {/* Photo facultative */}
      <div>
        <span className={label}>
          Votre photo <span className="font-normal text-plum/50">(facultatif)</span>
        </span>
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-blush/50 p-3">
          <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-white ring-1 ring-plum/10">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob) avant envoi
              <img src={photo.url} alt="Aperçu de votre photo" className="h-full w-full object-cover" />
            ) : (
              <span aria-hidden="true" className="text-2xl text-plum/25">☺</span>
            )}
          </span>
          <div className="grid min-w-0 flex-1 gap-1.5">
            <input
              id="rv-photo"
              type="file"
              name="photo"
              accept="image/*,.heic,.heif,.avif"
              onChange={(e) => pickPhoto(e.target.files?.[0] ?? null)}
              aria-label="Ajouter une photo (facultatif)"
              className="block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-rose-deep file:px-4 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-plum"
              {...err("photo")}
            />
            <span className="text-xs text-plum/55">Un portrait, de face de préférence · 5 Mo maximum. Sans photo, votre avis s&apos;affiche avec votre initiale.</span>
            {photo && (
              <button type="button" onClick={() => { setPhotoFile(null); const i = document.getElementById("rv-photo") as HTMLInputElement | null; if (i) i.value = ""; }} className="w-fit text-xs font-semibold text-rose-deep underline underline-offset-2">
                Retirer la photo
              </button>
            )}
          </div>
        </div>
        {msg("photo")}
      </div>

      {/* Consentement */}
      <div>
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-blush/50 p-4 text-sm leading-relaxed">
          <input type="checkbox" name="consent" className="mt-0.5 h-5 w-5 shrink-0 accent-[#C8176F]" {...err("consent")} />
          <span>{consentLabel}</span>
        </label>
        {msg("consent")}
      </div>

      <div className="grid gap-3">
        <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full shadow-lg shadow-rose-deep/30 disabled:opacity-60">
          {status === "sending" ? "Envoi en cours…" : "Envoyer mon avis"}
        </button>
        <p className="text-center text-xs text-plum/60">{moderation}</p>
      </div>

      {status === "error" && (
        <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-800">
          {serverError} Réessayez dans un instant ou écrivez directement via la page de contact.
        </p>
      )}
    </form>
  );
}
