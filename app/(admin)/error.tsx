"use client";

import Link from "next/link";
import Icon from "@/components/admin/Icon";

/**
 * Page d'erreur de l'espace admin : explicite et en français, au lieu de l'écran technique.
 * En production, le détail de l'erreur n'est jamais envoyé au navigateur : seule une référence (digest) l'est.
 */
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const dev = process.env.NODE_ENV !== "production";
  return (
    <main className="mx-auto grid min-h-svh max-w-xl content-center px-5 py-16">
      <div className="rounded-3xl bg-white p-7 shadow-xl shadow-rose-deep/10 ring-1 ring-plum/5 sm:p-9">
        <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-2xl bg-red-100 text-red-700">
          <Icon name="alert" className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-extrabold">Impossible d&apos;afficher cette page</h1>
        <p className="mt-3 text-plum/75">
          L&apos;espace admin n&apos;a pas pu charger ses données. Le plus souvent, <strong>la base de données est arrêtée ou injoignable</strong>.
        </p>

        <h2 className="mt-6 text-sm font-bold uppercase tracking-widest text-rose-deep">Que faire ?</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-plum/85">
          <li>
            <strong>En local (WAMP)</strong> : vérifiez que l&apos;icône WAMP est <strong>verte</strong>. Sinon, faites un clic gauche dessus puis « Démarrer tous les services ».
          </li>
          <li>
            Contrôlez que <code className="rounded bg-petal px-1.5 py-0.5 text-sm">DATABASE_URL</code> dans <code className="rounded bg-petal px-1.5 py-0.5 text-sm">.env.local</code> est correcte (utilisateur, mot de passe, nom de la base).
          </li>
          <li>
            <strong>En ligne</strong> : vérifiez dans l&apos;espace de l&apos;hébergeur que la base MySQL est active et que les variables d&apos;environnement sont renseignées.
          </li>
          <li>Cliquez ensuite sur « Réessayer ».</li>
        </ol>

        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-deep px-6 py-3 text-sm font-bold text-white hover:bg-plum">
            <Icon name="refresh" className="h-4 w-4" /> Réessayer
          </button>
          <Link href="/admin/login" className="inline-flex items-center justify-center rounded-full border border-plum/25 px-6 py-3 text-sm font-semibold hover:border-rose-deep hover:text-rose-deep">
            Page de connexion
          </Link>
          <Link href="/" className="inline-flex items-center justify-center px-3 py-3 text-sm font-semibold text-plum/60 underline">
            Retour au site
          </Link>
        </div>

        {(error.digest || dev) && (
          <p className="mt-6 break-words border-t border-plum/10 pt-4 text-xs text-plum/50">
            {error.digest && <>Référence : {error.digest}. </>}
            {dev && <>Détail (visible en développement uniquement) : {error.message}</>}
          </p>
        )}
      </div>
    </main>
  );
}
