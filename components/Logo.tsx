import Image from "next/image";
import { findLogo, findLogoLight } from "@/lib/logo";
import { profile } from "@/lib/profile";

type Props = {
  /** Hauteur du logo : sm 28 px · md 40 px · lg 72 px */
  size?: "sm" | "md" | "lg";
  /** "dark" = logo foncé pour fonds clairs ; "light" = logo clair pour fonds foncés */
  tone?: "dark" | "light";
  className?: string;
};

const HEIGHT = { sm: 28, md: 40, lg: 72 } as const;

/**
 * Composant unique pour le logo (preloader, navbar, footer…).
 * Lit /public/logo.svg ou /public/logo.png ; /public/logo-light.* est utilisé
 * sur fonds foncés s'il existe. Sans fichier : placeholder texte « DJP ».
 * Composant serveur : la détection du fichier se fait au build.
 */
export default function Logo({ size = "md", tone = "dark", className = "" }: Props) {
  const h = HEIGHT[size];
  const file = (tone === "light" && findLogoLight()) || findLogo();

  if (file) {
    // Fond foncé sans variante claire : on inverse en blanc avec un filtre CSS
    const invert = tone === "light" && !findLogoLight();
    return (
      <Image
        src={file.publicPath}
        alt={profile.name}
        width={h * 4}
        height={h}
        priority={size !== "lg" ? false : true}
        style={{ height: h, width: "auto" }}
        className={`object-contain ${invert ? "brightness-0 invert" : ""} ${className}`}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={profile.name}
      className={`inline-block font-display font-semibold leading-none tracking-[0.18em] ${
        tone === "light" ? "text-blush" : "text-plum"
      } ${className}`}
      style={{ fontSize: h * 0.62 }}
    >
      DJP
    </span>
  );
}
