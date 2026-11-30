"use client";

import { useEffect, useRef } from "react";
import Icon from "./Icon";

const DANGER = /supprim|révoqu|refus|déconnect|reconfigur/i;

/**
 * Fenêtre de confirmation (remplace window.confirm) : <dialog> natif ouvert en modal, donc
 * focus piégé dans la fenêtre, Échap pour annuler et fond assombri, sans dépendance.
 */
export default function ConfirmDialog({
  open,
  message,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const danger = DANGER.test(message);

  // Synchronise l'état React avec le dialogue natif (showModal / close)
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault(); // Échap : on passe par l'état React
        onCancel();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel(); // clic sur le fond
      }}
      aria-labelledby="confirm-title"
      className="m-auto w-[min(92vw,28rem)] rounded-3xl bg-white p-0 text-plum shadow-[0_30px_80px_-20px_rgba(27,21,32,0.5)] backdrop:bg-plum/60 backdrop:backdrop-blur-sm open:animate-[dlg_.18s_ease-out]"
    >
      <style>{`@keyframes dlg{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}`}</style>
      <div className="p-6 sm:p-7">
        <span aria-hidden="true" className={`grid h-12 w-12 place-items-center rounded-2xl ${danger ? "bg-red-100 text-red-700" : "bg-rose-deep/10 text-rose-deep"}`}>
          <Icon name={danger ? "trash" : "info"} className="h-6 w-6" />
        </span>
        <h2 id="confirm-title" className="mt-4 font-display text-xl font-extrabold normal-case tracking-normal">
          {danger ? "Confirmer cette action" : "Confirmation"}
        </h2>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-plum/70">{message}</p>
      </div>
      <div className="flex flex-col-reverse gap-2 bg-blush/60 px-6 py-4 sm:flex-row sm:justify-end sm:px-7">
        <button
          type="button"
          onClick={onCancel}
          autoFocus
          className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold ring-1 ring-plum/15 hover:text-rose-deep hover:ring-rose-deep/50"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-md transition-colors ${
            danger ? "bg-red-600 shadow-red-600/25 hover:bg-red-700" : "bg-rose-deep shadow-rose-deep/25 hover:bg-plum"
          }`}
        >
          <Icon name={danger ? "trash" : "check"} className="h-4 w-4" /> Confirmer
        </button>
      </div>
    </dialog>
  );
}
