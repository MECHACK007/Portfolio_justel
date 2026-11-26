"use client";

import { useState } from "react";
import { reviewSchema } from "@/lib/reviews/schema";

type Status = "idle" | "sending" | "success" | "error";
type Errors = Partial<Record<string, string>>;

const field =
  "w-full rounded-2xl border border-rose-soft/60 bg-white/70 px-4 py-3 text-base outline-none transition-colors placeholder:text-plum/40 focus:border-rose-deep aria-[invalid=true]:border-red-600";

/** Formulaire d'avis : note en étoiles, validation zod côté client, envoi vers /api/reviews. */
export default function ReviewForm({ consentLabel, moderation, success }: { consentLabel: string; moderation: string; success: string }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");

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
      const res = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Erreur d'envoi.");
      setStatus("success");
      form.reset();
      setRating(0);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Erreur d'envoi.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="rounded-3xl bg-petal p-8 text-center">
        <p className="font-display text-3xl font-semibold">{success}</p>
        <button type="button" className="btn btn-ghost mt-6" onClick={() => setStatus("idle")}>
          Laisser un autre avis
        </button>
      </div>
    );
  }

  const err = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `rv-err-${k}` } : {});
  const msg = (k: string) =>
    errors[k] && (
      <p id={`rv-err-${k}`} className="mt-1 text-sm text-red-700">
        {errors[k]}
      </p>
    );
  const shown = hover || rating;

  return (
    <form onSubmit={onSubmit} noValidate onChange={(e) => {
        const n = (e.target as unknown as HTMLInputElement).name;
        setErrors((prev) => {
          if (!prev[n]) return prev;
          const next = { ...prev };
          delete next[n];
          return next;
        });
      }}
       className="grid gap-5 rounded-3xl bg-blush p-6 shadow-xl shadow-rose-deep/10 ring-1 ring-rose-soft/40 sm:p-8">
      {/* Honeypot : invisible pour les humains */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Ne pas remplir <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Votre note</legend>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer" onMouseEnter={() => setHover(n)}>
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => { setRating(n); setErrors((p) => { const x = { ...p }; delete x.rating; return x; }); }} className="peer sr-only" />
              <span
                aria-hidden="true"
                className={`block rounded-lg text-4xl leading-none transition-transform hover:scale-110 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-rose-deep ${
                  n <= shown ? "text-gold" : "text-plum/20"
                }`}
              >
                ★
              </span>
              <span className="sr-only">{n} sur 5</span>
            </label>
          ))}
        </div>
        {msg("rating")}
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="rv-name" className="mb-1 block text-sm font-semibold">Nom</label>
          <input id="rv-name" name="name" autoComplete="name" required className={field} {...err("name")} />
          {msg("name")}
        </div>
        <div>
          <label htmlFor="rv-role" className="mb-1 block text-sm font-semibold">
            Fonction ou organisation <span className="font-normal text-plum/60">(optionnel)</span>
          </label>
          <input id="rv-role" name="role" className={field} {...err("role")} />
          {msg("role")}
        </div>
      </div>

      <div>
        <label htmlFor="rv-message" className="mb-1 block text-sm font-semibold">Votre avis</label>
        <textarea id="rv-message" name="message" rows={5} required maxLength={1000} className={field} {...err("message")} />
        {msg("message")}
      </div>

      <div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-[#D6336C]" {...err("consent")} />
          <span>{consentLabel}</span>
        </label>
        {msg("consent")}
      </div>

      <button type="submit" disabled={status === "sending"} className="btn btn-primary disabled:opacity-60">
        {status === "sending" ? "Envoi en cours…" : "Envoyer mon avis"}
      </button>
      <p className="text-center text-xs text-plum/60">{moderation}</p>

      {status === "error" && (
        <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-800">
          {serverError} Réessayez dans un instant ou écrivez directement via la page de contact.
        </p>
      )}
    </form>
  );
}
