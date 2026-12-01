import Link from "next/link";
import Logo from "@/components/Logo";
import Icon, { type IconName } from "./Icon";

/**
 * Mise en page des écrans d'accès (connexion, 2FA, mot de passe) : panneau prune à gauche sur grand écran
 * (signature du site et garanties de sécurité), formulaire à droite avec le logo.
 */
export default function AuthLayout({
  icon,
  title,
  intro,
  children,
  footer,
}: {
  icon: IconName;
  title: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1fr_1.1fr]">
      {/* Panneau de marque */}
      <aside className="relative hidden overflow-hidden bg-plum p-12 text-blush lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-24 h-80 w-80 rounded-full bg-rose-deep/40 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-0 h-72 w-72 rounded-full bg-gold/25 blur-3xl" />
        <div aria-hidden="true" className="dots pointer-events-none absolute right-12 top-1/3 h-24 w-36 text-blush/20" />
        <p className="relative text-xs font-bold uppercase tracking-[0.22em] text-gold">Espace admin</p>
        <div className="relative">
          {/* Espaces insécables : les guillemets restent collés aux mots ; text-balance répartit en deux lignes égales ; le « ouvrant déborde dans la marge pour aligner le texte */}
          <p className="max-w-md font-script text-4xl leading-tight text-blush [text-wrap:balance] xl:text-5xl">
            <span className="-ml-[0.6em] inline-block w-[0.6em] text-gold">«</span>L&apos;excellence est ma&nbsp;signature&nbsp;<span className="text-gold">»</span>
          </p>
          <p className="mt-4 max-w-sm text-blush/65">Gérez la galerie, les conférences, les témoignages et les demandes de CV du site.</p>
        </div>
        <ul className="relative grid gap-3 text-sm text-blush/75">
          {[
            ["lock", "Connexion chiffrée et session sécurisée"],
            ["shieldCheck", "Vérification en deux étapes obligatoire"],
            ["activity", "Chaque action est consignée dans un journal"],
          ].map(([i, t]) => (
            <li key={t} className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-blush/10 text-gold">
                <Icon name={i as IconName} className="h-4 w-4" />
              </span>
              {t}
            </li>
          ))}
        </ul>
      </aside>

      {/* Formulaire */}
      <main className="relative grid content-center overflow-hidden px-5 py-12 sm:px-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-rose-soft/40 blur-3xl lg:hidden" />
        <div className="relative mx-auto w-full max-w-md">
          <Link href="/" aria-label="Retour au site" className="mx-auto mb-8 block w-fit">
            <Logo variant="full" size="lg" />
          </Link>
          <div className="rounded-3xl bg-white p-6 shadow-[0_20px_60px_-25px_rgba(27,21,32,0.3)] ring-1 ring-plum/5 sm:p-8">
            <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-deep/10 text-rose-deep">
              <Icon name={icon} className="h-6 w-6" />
            </span>
            <h1 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">{title}</h1>
            {intro && <p className="mt-1.5 text-[0.95rem] text-plum/65">{intro}</p>}
            <div className="mt-6">{children}</div>
          </div>
          {footer && <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-1 text-sm">{footer}</div>}
        </div>
      </main>
    </div>
  );
}

export const authLink = "inline-flex items-center gap-1.5 font-semibold text-plum/60 transition-colors hover:text-rose-deep";
