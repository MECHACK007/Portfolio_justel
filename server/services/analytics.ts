import "server-only";
import { and, desc, gte, lt, sql } from "drizzle-orm";
import { getDb, t } from "@/server/db";
import { hmac, sha256 } from "@/server/security/crypto";

/**
 * Mesure d'audience interne, respectueuse de la vie privée :
 * - aucun cookie, aucune IP stockée ;
 * - « visiteur » = empreinte HMAC(jour) + IP + navigateur, qui change chaque jour et ne permet pas de suivre quelqu'un dans le temps ;
 * - les robots sont ignorés. Données conservées 13 mois.
 */

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|axios|facebookexternalhit/i;
const TZ_OFFSET = "INTERVAL 1 HOUR"; // Brazzaville = UTC+1 (pas d'heure d'été)

export function isBot(ua: string) {
  return !ua || BOTS.test(ua);
}

function deviceOf(ua: string): "mobile" | "tablette" | "ordinateur" {
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "tablette";
  if (/Mobi|iPhone|Android/i.test(ua)) return "mobile";
  return "ordinateur";
}

/** Chemin propre : sans paramètres ; les liens personnels (jetons) sont regroupés. */
export function cleanPath(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//")) return null;
  let p = raw.split(/[?#]/)[0].slice(0, 300);
  if (p.startsWith("/admin") || p.startsWith("/api")) return null;
  if (p.startsWith("/cv/telecharger")) p = "/cv/telecharger";
  return p.length > 1 ? p.replace(/\/+$/, "") : "/";
}

/** Domaine d'origine (sans www) si la visite vient d'un autre site. */
export function cleanReferrer(raw: unknown, ownHost: string | null): string | null {
  if (typeof raw !== "string" || !raw) return null;
  try {
    const host = new URL(raw).hostname.replace(/^www\./, "").toLowerCase();
    if (!host || (ownHost && host === ownHost.replace(/^www\./, "").split(":")[0])) return null;
    return host.slice(0, 120);
  } catch {
    return null;
  }
}

export async function recordPageView(input: { path: string; referrer: string | null; ip: string; ua: string }) {
  const day = new Date().toISOString().slice(0, 10);
  const visitor = sha256(`${hmac(`visit:${day}`)}|${input.ip}|${input.ua}`).slice(0, 32);
  const db = getDb();
  await db.insert(t.pageViews).values({ path: input.path, visitor, referrer: input.referrer, device: deviceOf(input.ua) });
  // Rétention : 13 mois (nettoyage occasionnel)
  if (Math.random() < 0.01) await db.delete(t.pageViews).where(lt(t.pageViews.createdAt, new Date(Date.now() - 400 * 86400_000)));
}

/** Nom lisible d'une source de trafic. */
export function sourceLabel(host: string | null) {
  if (!host) return "Accès direct";
  const h = host.toLowerCase();
  const known: [RegExp, string][] = [
    [/google\./, "Google"],
    [/bing\./, "Bing"],
    [/(^|\.)facebook\.com$|fb\.me|fb\.com/, "Facebook"],
    [/linkedin\.com|lnkd\.in/, "LinkedIn"],
    [/whatsapp|wa\.me/, "WhatsApp"],
    [/instagram\.com/, "Instagram"],
    [/^t\.co$|twitter\.com|^x\.com$/, "X (Twitter)"],
    [/youtube\.com|youtu\.be/, "YouTube"],
    [/duckduckgo/, "DuckDuckGo"],
  ];
  return known.find(([re]) => re.test(h))?.[1] ?? host;
}

/** Nom lisible d'une page du site. */
export function pageLabel(path: string) {
  const names: Record<string, string> = {
    "/": "Accueil",
    "/conferences-formations": "Conférences & formations",
    "/galerie": "Galerie",
    "/avis": "Avis",
    "/womancode": "WomanCode",
    "/lamuka": "Lamuka",
    "/academie": "Académie",
    "/demande-cv": "Demande de CV",
    "/cv/telecharger": "Téléchargement du CV",
  };
  if (names[path]) return names[path];
  if (path.startsWith("/expertise/")) return `Expertise · ${path.slice(11).replace(/-/g, " ")}`;
  return path;
}

const count = sql<number>`COUNT(*)`;
const uniq = sql<number>`COUNT(DISTINCT ${t.pageViews.visitor})`;

async function totals(from: Date, to: Date) {
  const [r] = await getDb()
    .select({ pv: count, v: uniq })
    .from(t.pageViews)
    .where(and(gte(t.pageViews.createdAt, from), lt(t.pageViews.createdAt, to)));
  return { pageviews: Number(r?.pv ?? 0), visitors: Number(r?.v ?? 0) };
}

export type AnalyticsReport = Awaited<ReturnType<typeof getAnalytics>>;

/** Rapport sur les N derniers jours, comparé aux N jours précédents. */
export async function getAnalytics(days: number) {
  const db = getDb();
  const now = new Date();
  const from = new Date(now.getTime() - days * 86400_000);
  const prevFrom = new Date(from.getTime() - days * 86400_000);
  const inRange = and(gte(t.pageViews.createdAt, from), lt(t.pageViews.createdAt, now));
  const dayExpr = sql<string>`DATE_FORMAT(DATE_ADD(${t.pageViews.createdAt}, ${sql.raw(TZ_OFFSET)}), '%Y-%m-%d')`;

  const [cur, prev, live, daily, pages, sources, devices] = await Promise.all([
    totals(from, now),
    totals(prevFrom, from),
    db.select({ v: uniq }).from(t.pageViews).where(gte(t.pageViews.createdAt, new Date(now.getTime() - 5 * 60_000))),
    db.select({ d: dayExpr, v: uniq, pv: count }).from(t.pageViews).where(inRange).groupBy(sql`1`).orderBy(sql`1`),
    db.select({ path: t.pageViews.path, pv: count, v: uniq }).from(t.pageViews).where(inRange).groupBy(t.pageViews.path).orderBy(desc(count)).limit(8),
    db.select({ ref: t.pageViews.referrer, v: uniq }).from(t.pageViews).where(inRange).groupBy(t.pageViews.referrer).orderBy(desc(uniq)).limit(20),
    db.select({ device: t.pageViews.device, v: uniq }).from(t.pageViews).where(inRange).groupBy(t.pageViews.device),
  ]);

  // Série quotidienne complète (jours sans visite = 0), en heure de Brazzaville
  const byDay = new Map(daily.map((r) => [String(r.d), { visitors: Number(r.v), pageviews: Number(r.pv) }]));
  const series: { date: string; visitors: number; pageviews: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() + 3600_000 - i * 86400_000).toISOString().slice(0, 10);
    series.push({ date: d, ...(byDay.get(d) ?? { visitors: 0, pageviews: 0 }) });
  }

  // Sources regroupées par nom lisible (google.com et google.fr -> Google)
  const src = new Map<string, number>();
  for (const s of sources) src.set(sourceLabel(s.ref), (src.get(sourceLabel(s.ref)) ?? 0) + Number(s.v));

  const pct = (a: number, b: number) => (b === 0 ? (a > 0 ? null : 0) : Math.round(((a - b) / b) * 100));

  return {
    days,
    visitors: cur.visitors,
    pageviews: cur.pageviews,
    perVisit: cur.visitors ? cur.pageviews / cur.visitors : 0,
    live: Number(live[0]?.v ?? 0),
    change: { visitors: pct(cur.visitors, prev.visitors), pageviews: pct(cur.pageviews, prev.pageviews) },
    series,
    pages: pages.map((p) => ({ label: pageLabel(p.path), path: p.path, value: Number(p.pv), visitors: Number(p.v) })),
    sources: [...src.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6),
    devices: (["ordinateur", "mobile", "tablette"] as const).map((d) => ({ device: d, value: Number(devices.find((x) => x.device === d)?.v ?? 0) })),
  };
}
