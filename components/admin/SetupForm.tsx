"use client";

import { useActionState } from "react";
import { setup2fa } from "@/server/actions/auth";
import type { State } from "@/shared/types";
import { BackupCodes, Feedback, Submit } from "./ActionForm";
import { btnCls, inputCls } from "./styles";
import Icon from "./Icon";

/**
 * Activation de la 2FA. Un seul composant client : après l'activation la session est renouvelée et la page
 * se recharge côté serveur, mais l'état (donc les codes de secours affichés une seule fois) est conservé.
 */
export default function SetupForm({ csrf, enabled, qr, secret }: { csrf: string; enabled: boolean; qr?: string; secret?: string }) {
  const [state, action] = useActionState(setup2fa, {} as State);

  if (state.codes) {
    return (
      <div className="grid gap-4">
        <p className="flex items-center gap-2 font-semibold text-green-800">
          <Icon name="shieldCheck" /> Vérification en deux étapes activée.
        </p>
        <BackupCodes codes={state.codes} continueHref="/admin" />
      </div>
    );
  }
  if (enabled) {
    return (
      <div className="grid gap-4">
        <p className="flex items-center gap-2 text-plum/75">
          <Icon name="shieldCheck" className="h-5 w-5 text-green-700" /> La vérification en deux étapes est active.
        </p>
        <a href="/admin" className={`${btnCls} justify-self-start`}>
          Aller au tableau de bord <Icon name="arrowRight" className="h-4 w-4" />
        </a>
      </div>
    );
  }
  return (
    <>
      <ol className="mb-5 grid gap-2 text-sm text-plum/75">
        {["Installez Google Authenticator, Authy ou 2FAS sur votre téléphone.", "Dans l'application, choisissez « Scanner un code QR ».", "Saisissez le code à 6 chiffres affiché."].map((t, i) => (
          <li key={t} className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-rose-deep text-xs font-bold text-white">{i + 1}</span>
            {t}
          </li>
        ))}
      </ol>
      <div className="mx-auto w-fit rounded-2xl bg-white p-3 ring-1 ring-plum/10">
        {/* eslint-disable-next-line @next/next/no-img-element -- data URL générée côté serveur */}
        <img src={qr} alt="QR code à scanner avec l'application d'authentification" width={200} height={200} />
      </div>
      <details className="mt-3 text-center text-xs text-plum/60">
        <summary className="cursor-pointer font-semibold hover:text-rose-deep">Impossible de scanner ? Saisie manuelle</summary>
        <p className="mt-2 break-all rounded-lg bg-blush px-3 py-2 font-mono text-sm tracking-wider text-plum">{secret}</p>
      </details>
      <form action={action} className="mt-5 grid gap-4">
        <input type="hidden" name="csrf" value={csrf} />
        <div>
          <label htmlFor="code" className="mb-1.5 block text-sm font-semibold">Code à 6 chiffres</label>
          <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={7} placeholder="000 000" className={`${inputCls} text-center font-mono text-2xl tracking-[0.4em]`} />
        </div>
        <Feedback state={state} />
        <Submit className={`${btnCls} w-full py-3`}>
          <Icon name="shieldCheck" className="h-4 w-4" /> Activer la vérification
        </Submit>
      </form>
    </>
  );
}
