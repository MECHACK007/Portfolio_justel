/**
 * Rubriques du site gérées depuis l'admin : un schéma de champs par rubrique.
 * Le formulaire de l'admin, la validation et l'affichage public partent tous de ces définitions.
 * Aucune dépendance serveur : importable côté client comme côté serveur.
 */

export type FieldType =
  | "text" // une ligne
  | "textarea" // texte long
  | "url" // lien https
  | "slug" // identifiant d'adresse (minuscules, tirets)
  | "list" // une valeur par ligne -> string[]
  | "paragraphs" // paragraphes séparés par une ligne vide -> string[]
  | "pairs" // « Libellé : valeur » par ligne -> [string, string][]
  | "stats" // « valeur | libellé » par ligne -> { value, label }[]
  | "image" // envoi d'image (ou chemin existant)
  | "images" // plusieurs images (album) -> string[]
  | "number" // nombre décimal (ex. coordonnées GPS)
  | "bool"; // case à cocher

export type Field = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  wide?: boolean;
  /** Champ technique rempli automatiquement (identifiant, coordonnées…) : jamais affiché dans le formulaire. */
  auto?: boolean;
  /** Identifiant d'adresse : généré à partir de ce champ quand il est laissé vide. */
  slugFrom?: string;
};

export type SectionDef = {
  id: string;
  label: string;
  /** Nom d'un élément au singulier (« une expertise »). */
  item: string;
  icon: "sparkles" | "trendUp" | "star" | "building" | "calendar" | "layers" | "activity" | "globe" | "mic" | "pin" | "users" | "image";
  /** Regroupement dans l'admin (ex. « Conférences »). */
  group?: string;
  description: string;
  /** Lien vers la rubrique sur le site public. */
  publicHref: string;
  /** Champ affiché comme titre / sous-titre dans la liste de l'admin. */
  titleKey: string;
  subtitleKey?: string;
  /** L'élément est une simple chaîne (ex. réalisations) : stockée sous la clé « text ». */
  scalar?: boolean;
  /** Préfixe ajouté aux images enregistrées sous forme de simple nom de fichier. */
  imageBase?: string;
  /** Rubrique de lieux : pays + ville en listes déroulantes avec recherche (coordonnées automatiques). */
  place?: "world" | "congo";
  fields: Field[];
};

export const SECTIONS: SectionDef[] = [
  {
    id: "expertise",
    label: "Expertises",
    item: "une expertise",
    icon: "sparkles",
    description: "Les domaines d'expertise de l'accueil, chacun avec sa page détaillée.",
    publicHref: "/#expertise",
    titleKey: "title",
    subtitleKey: "text",
    fields: [
      { key: "title", label: "Titre", type: "text", required: true },
      { key: "slug", label: "Adresse de la page", type: "slug", slugFrom: "title", hint: "Laissez vide : générée automatiquement à partir du titre (ex. : /expertise/transformation-digitale)." },
      { key: "text", label: "Résumé (carte de l'accueil)", type: "textarea", required: true, wide: true },
      { key: "lead", label: "Introduction de la page", type: "textarea", wide: true },
      { key: "body", label: "Paragraphes de la page", type: "paragraphs", wide: true, hint: "Séparez les paragraphes par une ligne vide." },
      { key: "points", label: "Points clés", type: "list", wide: true, hint: "Un point par ligne." },
    ],
  },
  {
    id: "realisations",
    label: "Réalisations",
    item: "une réalisation",
    icon: "trendUp",
    description: "Les réalisations marquantes listées sur l'accueil.",
    publicHref: "/#realisations",
    titleKey: "text",
    scalar: true,
    fields: [{ key: "text", label: "Réalisation", type: "textarea", required: true, wide: true }],
  },
  {
    id: "distinctions",
    label: "Distinctions",
    item: "une distinction",
    icon: "star",
    description: "Prix et reconnaissances.",
    publicHref: "/#distinctions",
    titleKey: "title",
    subtitleKey: "org",
    fields: [
      { key: "title", label: "Distinction", type: "text", required: true },
      { key: "year", label: "Année", type: "text", hint: "Facultative : une étoile s'affiche à la place." },
      { key: "org", label: "Organisme", type: "text", wide: true },
    ],
  },
  {
    id: "partenaires",
    label: "Partenaires",
    item: "un partenaire",
    icon: "building",
    description: "Organisations partenaires affichées dans le bandeau défilant.",
    publicHref: "/#partenaires",
    titleKey: "name",
    subtitleKey: "relation",
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "relation", label: "Relation", type: "text", hint: "Ex. : Consultante en innovation digitale" },
      { key: "logo", label: "Logo", type: "image", wide: true },
      { key: "logoWide", label: "Logo horizontal (plus large que haut)", type: "bool" },
    ],
  },
  {
    id: "formations",
    label: "Formations",
    item: "une formation",
    icon: "calendar",
    description: "Le catalogue de formations (page Conférences & formations, Académie).",
    publicHref: "/conferences-formations#formations",
    titleKey: "title",
    subtitleKey: "tagline",
    fields: [
      { key: "title", label: "Titre", type: "text", required: true },
      { key: "id", label: "Identifiant", type: "slug", slugFrom: "title", auto: true },
      { key: "tagline", label: "Accroche", type: "text", wide: true },
      { key: "duration", label: "Durée", type: "text" },
      { key: "format", label: "Format", type: "text" },
      { key: "level", label: "Niveau", type: "text" },
      { key: "audience", label: "Public", type: "text" },
      { key: "price", label: "Tarif", type: "text" },
      { key: "session", label: "Prochaine session", type: "text" },
      { key: "topics", label: "Programme", type: "list", wide: true, hint: "Un thème par ligne." },
      { key: "outcomes", label: "À la fin de la formation", type: "list", wide: true, hint: "Un résultat par ligne." },
    ],
  },
  {
    id: "programmes",
    label: "Programmes",
    item: "un programme",
    icon: "layers",
    description: "Les programmes présentés sur la page WomanCode (photo de couverture, affiche, galerie au clic).",
    publicHref: "/womancode#programmes",
    titleKey: "name",
    imageBase: "/images/justel/",
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "tagline", label: "Sous-titre", type: "text", hint: "Une phrase sous le nom du programme." },
      { key: "pos", label: "Cadrage de la photo", type: "text", hint: "Ex. : 50% 30% (horizontal vertical)" },
      { key: "img", label: "Photo", type: "image", wide: true },
      { key: "meta", label: "Informations", type: "pairs", wide: true, hint: "Une information par ligne : « Libellé : valeur »." },
      { key: "logo", label: "Logo (facultatif)", type: "image" },
      { key: "poster", label: "Affiche (facultatif)", type: "image", hint: "Affiche portrait, posée sur la photo de couverture." },
      { key: "photos", label: "Galerie (facultatif)", type: "images", wide: true, hint: "Si des photos sont ajoutées, un bouton « Voir la galerie » apparaît sur la carte." },
    ],
  },
  {
    id: "journey",
    label: "Parcours",
    item: "une étape",
    icon: "activity",
    description: "Les étapes du parcours (frise de l'accueil).",
    publicHref: "/#parcours",
    titleKey: "title",
    subtitleKey: "year",
    fields: [
      { key: "title", label: "Titre", type: "text", required: true },
      { key: "year", label: "Année", type: "text", required: true },
      { key: "tag", label: "Étiquette", type: "text", hint: "Ex. : Les débuts" },
      { key: "text", label: "Texte", type: "textarea", required: true, wide: true },
      { key: "roles", label: "Fonctions", type: "list", wide: true, hint: "Une fonction par ligne (facultatif)." },
      { key: "cta", label: "Bouton d'appel à l'action", type: "text", hint: "Facultatif, ex. : Travaillons ensemble" },
    ],
  },
  {
    id: "universes",
    label: "Univers",
    item: "un univers",
    icon: "globe",
    description: "Les organisations portées par Do-Justel (WomanCode, Lamuka, Académie).",
    publicHref: "/#univers",
    titleKey: "name",
    subtitleKey: "role",
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "id", label: "Identifiant", type: "slug", slugFrom: "name", auto: true },
      { key: "role", label: "Rôle", type: "text" },
      { key: "url", label: "Site web", type: "url" },
      { key: "moreHref", label: "Page détaillée", type: "text", hint: "Ex. : /womancode" },
      { key: "hook", label: "Présentation", type: "textarea", wide: true },
      { key: "logo", label: "Logo", type: "image", wide: true },
      { key: "tags", label: "Activités", type: "list", wide: true, hint: "Une activité par ligne." },
      { key: "stats", label: "Chiffres clés", type: "stats", wide: true, hint: "Un chiffre par ligne : « 2 500+ | femmes formées »." },
    ],
  },
  {
    id: "initiatives",
    label: "Autres initiatives",
    item: "une initiative",
    icon: "layers",
    description: "Les autres initiatives (MASTA, ALLO JUSTEL…), présentées avec les univers sur la page « Toutes les réalisations ».",
    publicHref: "/realisations",
    titleKey: "name",
    subtitleKey: "role",
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "id", label: "Identifiant", type: "slug", slugFrom: "name", auto: true },
      { key: "role", label: "Rôle", type: "text" },
      { key: "url", label: "Site web", type: "url" },
      { key: "moreHref", label: "Page détaillée", type: "text", hint: "Facultatif. Ex. : /masta" },
      { key: "hook", label: "Présentation", type: "textarea", wide: true },
      { key: "logo", label: "Logo", type: "image", wide: true },
      { key: "tags", label: "Activités", type: "list", wide: true, hint: "Une activité par ligne." },
      { key: "stats", label: "Chiffres clés", type: "stats", wide: true, hint: "Un chiffre par ligne : « 2018 | année de création »." },
    ],
  },
  {
    id: "ambassadrices",
    label: "Ambassadrices",
    item: "une ambassadrice",
    icon: "users",
    description: "Les ambassadrices WomanCode : carte sur la page WomanCode, page dédiée au clic sur la photo.",
    publicHref: "/womancode#ambassadrices",
    titleKey: "name",
    subtitleKey: "role",
    fields: [
      { key: "name", label: "Nom complet", type: "text", required: true },
      { key: "slug", label: "Adresse de la page", type: "slug", slugFrom: "name", hint: "Laissez vide : générée automatiquement à partir du nom." },
      { key: "role", label: "Titre", type: "text", required: true, hint: "Ex. : Ambassadrice WomanCode, Présidente des Ambassadrices…" },
      { key: "activity", label: "Activité", type: "text", hint: "Ex. : Entrepreneure & Formatrice" },
      { key: "location", label: "Localisation", type: "text", hint: "Ex. : Brazzaville, République du Congo" },
      { key: "photo", label: "Photo", type: "image", wide: true },
      { key: "pos", label: "Cadrage de la photo", type: "text", hint: "Ex. : 50% 25% (horizontal vertical). Baissez le 2e nombre pour montrer plus le haut." },
      { key: "featured", label: "Mettre en avant (carte plus grande, ex. la présidente)", type: "bool" },
      { key: "quote", label: "Citation", type: "textarea", wide: true, hint: "Facultative : une phrase forte affichée en grand sur sa page." },
      { key: "bio", label: "Son histoire", type: "paragraphs", required: true, wide: true, hint: "Séparez les paragraphes par une ligne vide." },
      { key: "firstPerson", label: "Texte écrit à la première personne (« je… »)", type: "bool" },
      { key: "ventures", label: "Ses initiatives", type: "pairs", wide: true, hint: "Une par ligne : « Nom : description »." },
      { key: "tags", label: "Domaines", type: "list", wide: true, hint: "Un domaine par ligne." },
      { key: "socials", label: "Réseaux sociaux", type: "pairs", wide: true, hint: "Une ligne par réseau : « Facebook : https://… ». Sans lien https, le nom du compte s'affiche simplement." },
    ],
  },
  {
    id: "albums",
    group: "Conférences",
    label: "Albums photo",
    item: "un album",
    icon: "image",
    description: "Les albums de « Conférences & médias en images » (cartes empilées, avec visionneuse au clic sur une photo).",
    publicHref: "/conferences-formations#medias",
    titleKey: "title",
    subtitleKey: "text",
    fields: [
      { key: "title", label: "Titre de l'album", type: "text", required: true },
      { key: "text", label: "Légende", type: "textarea", wide: true, hint: "Une ou deux phrases sous le titre." },
      { key: "photos", label: "Photos", type: "images", required: true, wide: true, hint: "La première photo est la grande image de la carte. Vous pouvez en ajouter plusieurs d'un coup." },
    ],
  },
  {
    id: "themes",
    group: "Conférences",
    label: "Thèmes de conférence",
    item: "un thème",
    icon: "mic",
    description: "Les sujets sur lesquels Do-Justel intervient (accueil et page Conférences & formations).",
    publicHref: "/conferences-formations",
    titleKey: "title",
    subtitleKey: "text",
    fields: [
      { key: "title", label: "Thème", type: "text", required: true },
      { key: "text", label: "Description", type: "textarea", required: true, wide: true },
    ],
  },
  {
    id: "institutions",
    group: "Conférences",
    label: "Institutions",
    item: "une institution",
    icon: "building",
    description: "Les institutions : nom sur la page Conférences & formations, nom + logo dans le bandeau Partenaires de l'accueil.",
    publicHref: "/#partenaires",
    titleKey: "name",
    fields: [
      { key: "name", label: "Nom de l'institution", type: "text", required: true, wide: true },
      { key: "logo", label: "Logo", type: "image", wide: true, hint: "Le logo s'affiche dans le bandeau Partenaires de l'accueil. Tous formats ; fond transparent ou blanc de préférence." },
    ],
  },
  {
    id: "lieux",
    place: "world",
    group: "Conférences",
    label: "Lieux d'intervention",
    item: "un lieu",
    icon: "pin",
    description: "Les villes de la carte du monde (interventions, formations suivies à l'étranger).",
    publicHref: "/conferences-formations#conferences",
    titleKey: "name",
    subtitleKey: "country",
    fields: [
      { key: "name", label: "Ville", type: "text", required: true },
      { key: "country", label: "Pays", type: "text", required: true },
      { key: "tag", label: "Année ou étiquette", type: "text", hint: "Ex. : 2024" },
      { key: "text", label: "Description", type: "textarea", required: true, wide: true },
      { key: "id", label: "Identifiant", type: "slug", slugFrom: "name", auto: true },
      { key: "code", label: "Code du pays", type: "text", required: true, auto: true },
      { key: "lat", label: "Ville (choisie dans la liste)", type: "number", required: true, auto: true },
      { key: "lon", label: "Ville (choisie dans la liste)", type: "number", required: true, auto: true },
    ],
  },
  {
    id: "localites",
    place: "congo",
    group: "Conférences",
    label: "Localités au Congo",
    item: "une localité",
    icon: "pin",
    description: "Les villes de la carte du Congo (formations WomanCode, programmes).",
    publicHref: "/conferences-formations#conferences",
    titleKey: "name",
    subtitleKey: "text",
    fields: [
      { key: "name", label: "Ville", type: "text", required: true },
      { key: "text", label: "Description", type: "textarea", required: true, wide: true },
      { key: "id", label: "Identifiant", type: "slug", slugFrom: "name", auto: true },
      { key: "lat", label: "Ville (choisie dans la liste)", type: "number", required: true, auto: true },
      { key: "lon", label: "Ville (choisie dans la liste)", type: "number", required: true, auto: true },
    ],
  },
];

export const sectionById = (id: string) => SECTIONS.find((s) => s.id === id);

/* ---------- Conversion données <-> texte des champs ---------- */

type Json = Record<string, unknown>;

/** Valeur d'un champ telle qu'affichée dans le formulaire. */
export function fieldToText(f: Field, v: unknown): string {
  if (v === undefined || v === null) return "";
  switch (f.type) {
    case "list":
      return Array.isArray(v) ? v.join("\n") : String(v);
    case "paragraphs":
      return Array.isArray(v) ? v.join("\n\n") : String(v);
    case "pairs":
      return Array.isArray(v) ? v.map((p) => (Array.isArray(p) ? `${p[0]} : ${p[1]}` : String(p))).join("\n") : "";
    case "stats":
      return Array.isArray(v) ? v.map((s) => `${(s as Json).value} | ${(s as Json).label}`).join("\n") : "";
    default:
      return String(v);
  }
}

const lines = (s: string) => s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

/** Texte saisi -> valeur stockée. Renvoie undefined pour un champ vide. */
export function textToField(f: Field, raw: string): unknown {
  const s = raw.replace(/\r\n/g, "\n").trim();
  if (f.type === "bool") return raw === "on" || raw === "1" || raw === "true";
  if (!s) return undefined;
  switch (f.type) {
    case "list":
      return lines(s).slice(0, 60).map((l) => l.slice(0, 500));
    case "paragraphs":
      return s.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean).slice(0, 30).map((p) => p.slice(0, 4000));
    case "pairs":
      return lines(s)
        .slice(0, 30)
        .map((l) => {
          const i = l.indexOf(":");
          return i < 0 ? [l.slice(0, 200), ""] : [l.slice(0, i).trim().slice(0, 200), l.slice(i + 1).trim().slice(0, 500)];
        });
    case "stats":
      return lines(s)
        .slice(0, 12)
        .map((l) => {
          const [value, ...rest] = l.split("|");
          return { value: value.trim().slice(0, 40), label: rest.join("|").trim().slice(0, 120) };
        });
    case "slug":
      return s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80);
    case "textarea":
      return s.slice(0, 5000);
    case "number": {
      const n = Number(s.replace(",", "."));
      return Number.isFinite(n) ? Math.round(n * 1e6) / 1e6 : undefined;
    }
    default:
      return s.slice(0, 300);
  }
}

/** Titre lisible d'un élément (liste de l'admin). */
export function itemTitle(def: SectionDef, data: Json) {
  return String(data[def.titleKey] ?? "Sans titre");
}
