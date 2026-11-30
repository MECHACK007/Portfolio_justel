import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { getDb, t } from "@/server/db";
import { sectionCounts } from "@/server/services/sections";

/**
 * Chiffres du tableau de bord.
 * - galerie, conférences, témoignages : la base (source unique, contenu du site importé) ;
 * - autres rubriques : fichiers du site (data/*.json).
 */
const count = async (q: Promise<{ n: number }[]>) => Number((await q)[0]?.n ?? 0);
const n = sql<number>`count(*)`;

/** total = visibles sur le site ; hidden = masqués depuis l'admin. */
export type ContentCount = { total: number; hidden: number };

export async function getDashboardCounts() {
  const db = getDb();
  const g = t.galleryItems;
  const [photosAll, photosPub, videosAll, videosPub, confs, testiAll, testiPub, cvPending, testiPending] = await Promise.all([
    count(db.select({ n }).from(g).where(eq(g.type, "photo"))),
    count(db.select({ n }).from(g).where(and(eq(g.type, "photo"), eq(g.publie, true)))),
    count(db.select({ n }).from(g).where(eq(g.type, "video"))),
    count(db.select({ n }).from(g).where(and(eq(g.type, "video"), eq(g.publie, true)))),
    count(db.select({ n }).from(t.conferences)),
    count(db.select({ n }).from(t.testimonials)),
    count(db.select({ n }).from(t.testimonials).where(eq(t.testimonials.publie, true))),
    count(db.select({ n }).from(t.cvRequests).where(eq(t.cvRequests.statut, "en_attente"))),
    count(db.select({ n }).from(t.testimonials).where(eq(t.testimonials.enAttente, true))),
  ]);

  const sections = await sectionCounts();
  const part = (all: number, pub: number): ContentCount => ({ total: pub, hidden: all - pub });

  return {
    photos: part(photosAll, photosPub),
    videos: part(videosAll, videosPub),
    conferences: part(confs, confs),
    testimonials: part(testiAll, testiPub),
    cvPending,
    testimonialsPending: testiPending,
    /** Rubriques du site (base, ou fichiers d'origine si une rubrique n'a pas encore été importée). */
    sections: sections.map((c) => ({ label: c.label, value: c.total, href: `/admin/rubriques/${c.id}` })),
    /** Partie Conférences du site : thèmes, institutions, lieux de la carte. */
    conferenceParts: Object.fromEntries(sections.filter((c) => ["themes", "institutions", "lieux", "localites"].includes(c.id)).map((c) => [c.id, c.total])) as Record<"themes" | "institutions" | "lieux" | "localites", number>,
  };
}
