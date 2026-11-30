/** Découpe une liste en pages (numéro de page lu dans l'URL, ramené dans les bornes). */
export function paginate<T>(list: T[], rawPage: unknown, perPage: number) {
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(pages, Math.max(1, Number(rawPage) || 1));
  const offset = (page - 1) * perPage;
  return { items: list.slice(offset, offset + perPage), page, pages, total, offset, from: total ? offset + 1 : 0, to: Math.min(offset + perPage, total) };
}

/** Construit l'adresse d'une page en gardant les autres paramètres (filtre…). La page 1 n'apparaît pas dans l'URL. */
export function pageHref(base: string, params: Record<string, string | undefined>, page: number, key = "page") {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
  if (page > 1) q.set(key, String(page));
  const qs = q.toString();
  return `${base}${qs ? `?${qs}` : ""}`;
}
