"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { iconBtnCls } from "./styles";

/**
 * Bouton « modifier » qui ouvre une petite fenêtre (dialog natif : Échap pour fermer, focus gardé dedans).
 * Le contenu (formulaire rendu côté serveur) est passé en enfant.
 */
export default function EditDialog({ title, label = "Modifier", children }: { title: string; label?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={iconBtnCls} aria-label={label} title={label}>
        <Icon name="edit" className="h-3.5 w-3.5" />
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false); // clic sur le fond
        }}
        aria-label={title}
        className="m-auto w-[min(92vw,26rem)] rounded-3xl bg-white p-0 text-plum shadow-[0_30px_80px_-20px_rgba(27,21,32,0.5)] backdrop:bg-plum/60 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between gap-3 border-b border-plum/10 px-5 py-4">
          <p className="font-display text-lg font-extrabold">{title}</p>
          <button type="button" onClick={() => setOpen(false)} className={iconBtnCls} aria-label="Fermer">
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </dialog>
    </>
  );
}
