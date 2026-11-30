"use client";

import { useEffect, useState } from "react";
import { contactSchema } from "@/shared/schemas/contact";
import { CONTACT_REASONS, links } from "@/shared/profile";
import { REASON_KEY, onContactReason } from "@/components/site-state";

type Status = "idle" | "sending" | "success" | "error";
type Errors = Partial<Record<string, string>>;

const field =
  "w-full rounded-2xl border border-rose-soft/60 bg-white/70 px-4 py-3 text-base outline-none transition-colors placeholder:text-plum/40 focus:border-rose-deep aria-[invalid=true]:border-red-600";

/** Formulaire de contact : validation zod côté client, envoi vers /api/contact. */
export default function ContactForm() {
  const [reason, setReason] = useState<string>(CONTACT_REASONS[0]);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");

  // Motif présélectionné depuis « Inviter Do-Justel à votre événement »
  useEffect(() => {
    // Motif choisi sur une autre page (ex. /conferences-formations), lu après le montage
    const timer = setTimeout(() => {
      try {
        const stored = sessionStorage.getItem(REASON_KEY);
        sessionStorage.removeItem(REASON_KEY);
        if (stored && (CONTACT_REASONS as readonly string[]).includes(stored)) setReason(stored);
      } catch {}
    }, 0);
    const off = onContactReason(setReason);
    return () => {
      clearTimeout(timer);
      off();
    };
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const issue of parsed.error.issues) errs[String(issue.path[0])] ??= issue.message;
      setErrors(errs);
      setStatus("idle");
      return;
    }

    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Erreur d'envoi.");
      setStatus("success");
      form.reset();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Erreur d'envoi.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="rounded-3xl bg-petal p-8 text-center">
        <p className="font-display text-3xl font-semibold">Merci, message envoyé !</p>
        <p className="mt-3 text-plum/80">Vous recevrez une réponse très bientôt.</p>
        <button type="button" className="btn btn-ghost mt-6" onClick={() => setStatus("idle")}>
          Envoyer un autre message
        </button>
      </div>
    );
  }

  const err = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `err-${k}` } : {});
  const msg = (k: string) =>
    errors[k] && (
      <p id={`err-${k}`} className="mt-1 text-sm text-red-700">
        {errors[k]}
      </p>
    );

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

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="mb-1 block text-sm font-semibold">Nom</label>
          <input id="c-name" name="name" autoComplete="name" required className={field} {...err("name")} />
          {msg("name")}
        </div>
        <div>
          <label htmlFor="c-email" className="mb-1 block text-sm font-semibold">Email</label>
          <input id="c-email" name="email" type="email" autoComplete="email" required className={field} {...err("email")} />
          {msg("email")}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-phone" className="mb-1 block text-sm font-semibold">
            Téléphone <span className="font-normal text-plum/60">(optionnel)</span>
          </label>
          <input id="c-phone" name="phone" type="tel" autoComplete="tel" className={field} {...err("phone")} />
          {msg("phone")}
        </div>
        <div>
          <label htmlFor="c-reason" className="mb-1 block text-sm font-semibold">Motif</label>
          <select id="c-reason" name="reason" value={reason} onChange={(e) => setReason(e.target.value)} className={field} {...err("reason")}>
            {CONTACT_REASONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          {msg("reason")}
        </div>
      </div>

      <div>
        <label htmlFor="c-message" className="mb-1 block text-sm font-semibold">Message</label>
        <textarea id="c-message" name="message" rows={5} required className={field} {...err("message")} />
        {msg("message")}
      </div>

      <button type="submit" disabled={status === "sending"} className="btn btn-primary disabled:opacity-60">
        {status === "sending" ? "Envoi en cours…" : "Envoyer le message"}
      </button>

      {status === "error" && (
        <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-800">
          {serverError} Vous pouvez aussi m&apos;écrire directement sur{" "}
          <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
            WhatsApp
          </a>
          .
        </p>
      )}
    </form>
  );
}
