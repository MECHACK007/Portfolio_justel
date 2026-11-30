import Image from "next/image";
import { findLogo, findLogoMark } from "@/server/services/logo";
import { profile } from "@/shared/profile";

type Props = {
  /** Hauteur du logo : sm 28 px · md 40 px · lg 72 px · xl 88 px */
  size?: "sm" | "md" | "lg" | "xl";
  /** "mark" = symbole seul (petites tailles) ; "full" = logo complet avec le nom et la signature */
  variant?: "mark" | "full";
  /** "light" = texte clair pour le repli « DJP » sur fond sombre (le vrai logo est en couleurs) */
  tone?: "dark" | "light";
  className?: string;
};

const HEIGHT = { sm: 28, md: 40, lg: 72, xl: 88 } as const;
// Rapports largeur / hauteur des fichiers fournis (logo-mark.png 566×704, logo.png 1062×1045)
const RATIO = { mark: 0.804, full: 1.016 } as const;

/**
 * Composant unique pour le logo (chargement, barre de navigation, pied de page…).
 * Lit /public/logo-mark.png (symbole) et /public/logo.png (logo complet), à fond transparent.
 * Le logo est en couleurs : sur fond sombre, placez-le sur une pastille claire.
 * Sans fichier : repli texte « DJP ». Composant serveur : détection au build.
 */
export default function Logo({ size = "md", variant = "mark", tone = "dark", className = "" }: Props) {
  const h = HEIGHT[size];
  const file = (variant === "mark" && findLogoMark()) || findLogo();

  if (file) {
    const ratio = file === findLogoMark() ? RATIO.mark : RATIO.full;
    return (
      <Image
        src={file.publicPath}
        alt={profile.name}
        width={Math.round(h * ratio)}
        height={h}
        priority={variant === "mark" && size === "xl"}
        style={{ height: h, width: "auto" }}
        className={`object-contain ${className}`}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={profile.name}
      className={`inline-block font-display font-extrabold leading-none tracking-[0.18em] ${tone === "light" ? "text-blush" : "text-plum"} ${className}`}
      style={{ fontSize: h * 0.62 }}
    >
      DJP<span className="text-rose-deep">.</span>
    </span>
  );
}
