"use client";

import { useActionState, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import type { State } from "@/shared/types";
import ConfirmDialog from "./ConfirmDialog";
import Icon from "./Icon";
import { btnCls } from "./styles";


/** Bouton d'envoi : indicateur de chargement pendant l'action, libellé conservé (pas de saut de taille). */
export function Submit({ children, className = btnCls }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={className}>
      {pending && (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 animate-spin" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M21 12a9 9 0 1 1-6.2-8.6" strokeLinecap="round" />
        </svg>
      )}
      {children}
    </button>
  );
}

/** Codes de secours affichés une seule fois : copier ou télécharger en .txt. */
export function BackupCodes({ codes, continueHref }: { codes: string[]; continueHref?: string }) {
  const [copied, setCopied] = useState(false);
  const text = `Codes de secours — espace admin Do-Justel PIANDA\nChaque code ne fonctionne qu'une fois.\n\n${codes.join("\n")}\n`;
  return (
    <div className="relative overflow-hidden rounded-2xl bg-plum p-5 text-blush">
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-rose-deep/40 blur-3xl" />
      <p className="relative flex items-start gap-2 text-sm font-semibold text-gold">
        <Icon name="key" className="mt-0.5 h-4 w-4" />
        Notez ces codes maintenant : ils ne seront plus jamais affichés. Chacun ne sert qu&apos;une fois.
      </p>
      <ul className="relative mt-4 grid grid-cols-2 gap-2 font-mono text-[0.95rem]">
        {codes.map((c) => (
          <li key={c} className="rounded-lg bg-blush/10 px-3 py-1.5 text-center tracking-wider">
            {c}
          </li>
        ))}
      </ul>
      <div className="relative mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(codes.join("\n"));
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
          className="inline-flex items-center gap-2 rounded-full bg-blush px-4 py-2 text-sm font-bold text-plum hover:bg-white"
        >
          <Icon name={copied ? "check" : "file"} className="h-4 w-4" /> {copied ? "Copiés" : "Copier"}
        </button>
        <a
          href={`data:text/plain;charset=utf-8,${encodeURIComponent(text)}`}
          download="codes-de-secours-admin.txt"
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-blush ring-1 ring-blush/30 hover:bg-blush/10"
        >
          <Icon name="download" className="h-4 w-4" /> Télécharger
        </a>
        {continueHref && (
          <a href={continueHref} className="ml-auto inline-flex items-center gap-2 rounded-full bg-rose-deep px-4 py-2 text-sm font-bold text-white hover:bg-gold hover:text-plum">
            Continuer <Icon name="arrowRight" className="h-4 w-4" />
          </a>
        )}
      </div>
    </div>
  );
}

/** Message de retour d'une action (succès ou erreur). */
export function Feedback({ state }: { state: State }) {
  if (state.error)
    return (
      <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-800">
        <Icon name="alert" className="mt-0.5 h-4 w-4" /> {state.error}
      </p>
    );
  if (state.ok)
    return (
      <p role="status" className="flex items-start gap-2 rounded-xl bg-green-50 px-3.5 py-2.5 text-sm font-semibold text-green-800">
        <Icon name="checkCircle" className="mt-0.5 h-4 w-4" /> {state.ok}
      </p>
    );
  return null;
}

/** Formulaire branché sur une server action : jeton CSRF, état de chargement, messages d'erreur / de succès. */
export default function ActionForm({
  action,
  csrf,
  children,
  className = "grid gap-4",
  confirm,
}: {
  action: (prev: State, fd: FormData) => Promise<State>;
  csrf: string;
  children: React.ReactNode;
  className?: string;
  /** Demande une confirmation avant l'envoi (suppressions). */
  confirm?: string;
}) {
  const [state, formAction] = useActionState(action, {} as State);
  const formRef = useRef<HTMLFormElement>(null);
  const confirmed = useRef(false);
  const [asking, setAsking] = useState(false);
  return (
    <form
      ref={formRef}
      action={formAction}
      className={className}
      onSubmit={(e) => {
        // Confirmation : on bloque l'envoi, on ouvre la fenêtre, puis on renvoie le formulaire une fois validé
        if (confirm && !confirmed.current) {
          e.preventDefault();
          setAsking(true);
          return;
        }
        confirmed.current = false;
      }}
    >
      <input type="hidden" name="csrf" value={csrf} />
      {children}
      <Feedback state={state} />
      {state.codes && <BackupCodes codes={state.codes} />}
      {confirm && (
        <ConfirmDialog
          open={asking}
          message={confirm}
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            confirmed.current = true;
            formRef.current?.requestSubmit();
          }}
        />
      )}
    </form>
  );
}
