"use client";

import { useId, useState } from "react";
import Icon from "./Icon";
import { inputCls } from "./styles";

/** Champ mot de passe avec bouton afficher / masquer. */
export default function PasswordField({
  name,
  label,
  autoComplete,
  minLength,
  hint,
  autoFocus,
}: {
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
  hint?: string;
  autoFocus?: boolean;
}) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          autoFocus={autoFocus}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`${inputCls} pr-12`}
        />
        <button
          type="button"
          onClick={() => setShown((v) => !v)}
          aria-label={shown ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-pressed={shown}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-plum/45 transition-colors hover:text-rose-deep"
        >
          <Icon name={shown ? "eyeOff" : "eye"} />
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-plum/55">
          {hint}
        </p>
      )}
    </div>
  );
}
