/**
 * Limitation simple en mémoire : MAX envois par IP et par fenêtre.
 * Suffisant pour démarrer (instance unique). Sur serverless ou multi-instances,
 * remplacer par un stockage partagé (Redis, etc.).
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX = 5;
const hits = new Map<string, number[]>();

export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  // Nettoyage occasionnel pour éviter la croissance infinie
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW_MS) hits.delete(k);
  return false;
}
