// Pas de « server-only » ici : ce schéma est aussi importé par les scripts CLI (scripts/create-admin.ts).
import { sql } from "drizzle-orm";
import { boolean, datetime, index, int, mysqlEnum, mysqlTable, text, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

const now = () => datetime("created_at", { mode: "date", fsp: 3 }).notNull().default(sql`CURRENT_TIMESTAMP(3)`);

export const admins = mysqlTable("admins", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  /** Secret TOTP chiffré (AES-256-GCM) : jamais en clair. */
  totpSecret: text("totp_secret"),
  totpEnabled: boolean("totp_enabled").notNull().default(false),
  createdAt: now(),
});

export const adminBackupCodes = mysqlTable(
  "admin_backup_codes",
  {
    id: int("id").autoincrement().primaryKey(),
    adminId: int("admin_id").notNull(),
    codeHash: varchar("code_hash", { length: 64 }).notNull(),
    usedAt: datetime("used_at", { mode: "date", fsp: 3 }),
  },
  (t) => [index("bc_admin").on(t.adminId)],
);

export const sessions = mysqlTable(
  "sessions",
  {
    /** SHA-256 du jeton (le jeton lui-même n'est jamais stocké). */
    id: varchar("id", { length: 64 }).primaryKey(),
    adminId: int("admin_id").notNull(),
    twofaDone: boolean("twofa_done").notNull().default(false),
    createdAt: now(),
    lastSeenAt: datetime("last_seen_at", { mode: "date", fsp: 3 }).notNull(),
    expireLe: datetime("expire_le", { mode: "date", fsp: 3 }).notNull(),
    ip: varchar("ip", { length: 64 }),
    userAgent: varchar("user_agent", { length: 255 }),
  },
  (t) => [index("s_admin").on(t.adminId)],
);

export const loginAttempts = mysqlTable(
  "login_attempts",
  {
    id: int("id").autoincrement().primaryKey(),
    ip: varchar("ip", { length: 64 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    success: boolean("success").notNull().default(false),
    createdAt: now(),
  },
  (t) => [index("la_ip").on(t.ip, t.createdAt), index("la_email").on(t.email, t.createdAt)],
);

export const passwordResets = mysqlTable("password_resets", {
  id: int("id").autoincrement().primaryKey(),
  adminId: int("admin_id").notNull(),
  tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
  expireLe: datetime("expire_le", { mode: "date", fsp: 3 }).notNull(),
  utiliseLe: datetime("utilise_le", { mode: "date", fsp: 3 }),
  createdAt: now(),
});

/** Limitation de débit partagée (contact, demandes de CV, avis) : stockée en base, pas en mémoire. */
export const rateLimits = mysqlTable(
  "rate_limits",
  {
    id: int("id").autoincrement().primaryKey(),
    bucket: varchar("bucket", { length: 40 }).notNull(),
    key: varchar("key", { length: 255 }).notNull(),
    createdAt: now(),
  },
  (t) => [index("rl_key").on(t.bucket, t.key, t.createdAt)],
);

export const galleryItems = mysqlTable("gallery_items", {
  id: int("id").autoincrement().primaryKey(),
  type: mysqlEnum("type", ["photo", "video"]).notNull(),
  /** photo : nom du fichier stocké (servi via /media/…) ; vidéo : lien YouTube/Vimeo/Facebook. */
  url: varchar("url", { length: 500 }).notNull(),
  legende: varchar("legende", { length: 300 }).notNull().default(""),
  width: int("width"),
  height: int("height"),
  /** Catégorie de la galerie publique (evenements, portraits, affiches…). */
  categorie: varchar("categorie", { length: 40 }),
  /** Aperçu flou (data URL WebP ~20 px) affiché pendant le chargement. */
  blur: text("blur"),
  /** Cadrage CSS object-position (ex. « 50% 20% »). */
  position: varchar("position", { length: 40 }),
  /** Clé d'origine pour les éléments importés depuis data/*.json (évite les doublons). */
  cle: varchar("cle", { length: 255 }).unique(),
  ordre: int("ordre").notNull().default(0),
  publie: boolean("publie").notNull().default(true),
  createdAt: now(),
});

export const conferences = mysqlTable("conferences", {
  id: int("id").autoincrement().primaryKey(),
  date: datetime("date", { mode: "date" }).notNull(),
  evenement: varchar("evenement", { length: 200 }).notNull(),
  ville: varchar("ville", { length: 100 }).notNull(),
  pays: varchar("pays", { length: 100 }).notNull(),
  theme: varchar("theme", { length: 300 }).notNull().default(""),
  role: varchar("role", { length: 150 }).notNull().default(""),
  image: varchar("image", { length: 500 }),
  createdAt: now(),
});

export const testimonials = mysqlTable("testimonials", {
  id: int("id").autoincrement().primaryKey(),
  nom: varchar("nom", { length: 120 }).notNull(),
  organisation: varchar("organisation", { length: 150 }).notNull().default(""),
  texte: text("texte").notNull(),
  /** Note de 1 à 5 étoiles. */
  rating: int("rating").notNull().default(5),
  photo: varchar("photo", { length: 500 }),
  /** Clé d'origine pour les témoignages importés depuis data/testimonials.json. */
  cle: varchar("cle", { length: 255 }).unique(),
  publie: boolean("publie").notNull().default(true),
  /** Avis déposé par un visiteur, pas encore examiné : masqué du site tant qu'il n'est pas publié. */
  enAttente: boolean("en_attente").notNull().default(false),
  /** Date à laquelle le visiteur a coché « J'accepte que mon avis soit publié » (preuve du consentement). Vide : avis ajouté par l'admin. */
  consentAt: datetime("consent_at", { mode: "date", fsp: 3 }),
  createdAt: now(),
});

export const cvRequests = mysqlTable(
  "cv_requests",
  {
    id: int("id").autoincrement().primaryKey(),
    nom: varchar("nom", { length: 120 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    organisation: varchar("organisation", { length: 150 }).notNull().default(""),
    motif: text("motif").notNull(),
    statut: mysqlEnum("statut", ["en_attente", "autorisee", "refusee", "revoquee"]).notNull().default("en_attente"),
    tokenHash: varchar("token_hash", { length: 64 }),
    expireLe: datetime("expire_le", { mode: "date", fsp: 3 }),
    utiliseLe: datetime("utilise_le", { mode: "date", fsp: 3 }),
    decidedAt: datetime("decided_at", { mode: "date", fsp: 3 }),
    createdAt: now(),
  },
  (t) => [uniqueIndex("cv_token").on(t.tokenHash), index("cv_statut").on(t.statut)],
);

export const auditLog = mysqlTable(
  "audit_log",
  {
    id: int("id").autoincrement().primaryKey(),
    adminId: int("admin_id"),
    action: varchar("action", { length: 80 }).notNull(),
    cible: varchar("cible", { length: 200 }).notNull().default(""),
    ip: varchar("ip", { length: 64 }),
    createdAt: now(),
  },
  (t) => [index("al_date").on(t.createdAt)],
);

/**
 * Mesure d'audience interne (sans cookie, sans IP stockée) : une ligne par page vue.
 * `visitor` = empreinte anonyme qui change chaque jour (HMAC du jour + IP + navigateur), non réversible.
 */
export const pageViews = mysqlTable(
  "page_views",
  {
    id: int("id").autoincrement().primaryKey(),
    path: varchar("path", { length: 300 }).notNull(),
    visitor: varchar("visitor", { length: 32 }).notNull(),
    referrer: varchar("referrer", { length: 120 }),
    device: mysqlEnum("device", ["mobile", "tablette", "ordinateur"]).notNull(),
    createdAt: now(),
  },
  (t) => [index("pv_date").on(t.createdAt), index("pv_visitor").on(t.createdAt, t.visitor)],
);

/**
 * Rubriques du site (expertises, réalisations, distinctions, partenaires, formations, programmes, parcours, univers).
 * Chaque élément garde sa forme d'origine en JSON ; le schéma de champs de chaque rubrique est dans shared/sections.ts.
 */
export const siteItems = mysqlTable(
  "site_items",
  {
    id: int("id").autoincrement().primaryKey(),
    section: varchar("section", { length: 40 }).notNull(),
    data: text("data").notNull(),
    ordre: int("ordre").notNull().default(0),
    publie: boolean("publie").notNull().default(true),
    cle: varchar("cle", { length: 255 }).unique(),
    createdAt: now(),
  },
  (t) => [index("si_section").on(t.section, t.ordre)],
);
