"use client";

import { useState } from "react";
import { cvRequestSchema } from "@/shared/schemas/cv";

const field =
  "w-full rounded-2xl border border-rose-soft/60 bg-white/70 px-4 py-3 text-base outline-none transition-colors placeholder:text-plum/40 focus:border-rose-deep aria-[invalid=true]:border-red-600";

/** Demande d'accès au CV : validée par Do-Justel, puis lien personnel à usage unique envoyé par email. */
export default function CvRequestForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = cvRequestSchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) errs[String(i.path[0])] ??= i.message;
      setErrors(errs);
      return;
    }
    setErrors({});
    setServerError("");
    setStatus("sending");
    try {
      const res = await fetch("/api/cv/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Envoi impossible.");
      setStatus("success");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Envoi impossible.");
      setStatus("idle");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="rounded-3xl bg-petal p-8 text-center">
        <p className="font-display text-2xl font-extrabold">Demande envoyée.</p>
        <p className="mt-3 text-plum/80">Vous recevrez par email un lien de téléchargement personnel si votre demande est acceptée.</p>
      </div>
    );
  }

  const inv = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `cv-${k}` } : {});
  const msg = (k: string) => errors[k] && <p id={`cv-${k}`} className="mt-1 text-sm text-red-700">{errors[k]}</p>;

  return (
    <form onSubmit={onSubmit} noValidate className="relative grid gap-5 rounded-3xl bg-white p-6 shadow-xl shadow-rose-deep/10 ring-1 ring-rose-soft/40 sm:p-8">
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Ne pas remplir <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cv-nom" className="mb-1 block text-sm font-semibold">Nom</label>
          <input id="cv-nom" name="nom" autoComplete="name" required className={field} {...inv("nom")} />
          {msg("nom")}
        </div>
        <div>
          <label htmlFor="cv-email" className="mb-1 block text-sm font-semibold">Email</label>
          <input id="cv-email" name="email" type="email" autoComplete="email" required className={field} {...inv("email")} />
          {msg("email")}
        </div>
      </div>
      <div>
        <label htmlFor="cv-org" className="mb-1 block text-sm font-semibold">Organisation <span className="font-normal text-plum/60">(facultatif)</span></label>
        <input id="cv-org" name="organisation" autoComplete="organization" className={field} />
      </div>
      <div>
        <label htmlFor="cv-motif" className="mb-1 block text-sm font-semibold">Motif de la demande</label>
        <textarea id="cv-motif" name="motif" rows={4} required className={field} placeholder="Ex. : invitation à une conférence, recrutement, partenariat…" {...inv("motif")} />
        {msg("motif")}
      </div>
      {serverError && <p role="alert" className="text-sm font-semibold text-red-700">{serverError}</p>}
      <button type="submit" disabled={status === "sending"} className="btn btn-primary justify-self-start disabled:opacity-60">
        {status === "sending" ? "Envoi…" : "Envoyer la demande"}
      </button>
    </form>
  );
}
