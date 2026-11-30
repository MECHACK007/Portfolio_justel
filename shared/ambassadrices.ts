/** Forme d'une ambassadrice (rubrique « ambassadrices ») et utilitaires d'affichage. */
export type Ambassadrice = {
  name: string;
  slug: string;
  role: string;
  activity: string;
  location: string;
  photo?: string;
  pos: string;
  featured?: boolean;
  quote: string;
  bio: string[];
  firstPerson?: boolean;
  ventures: [string, string][];
  tags: string[];
  socials: [string, string][];
};

/** Initiales pour l'avatar de secours quand il n'y a pas de photo. */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^\p{L}/u.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

/** Un réseau est cliquable seulement si on a un vrai lien https. */
export const isLink = (v: string) => /^https:\/\/[^\s]+$/.test(v);
