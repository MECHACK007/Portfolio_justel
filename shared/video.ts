/** Vidéos : liens YouTube, Vimeo ou Facebook uniquement (aucun upload vidéo). */
const HOSTS = new Set([
  "youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be",
  "vimeo.com", "www.vimeo.com", "player.vimeo.com",
  "facebook.com", "www.facebook.com", "m.facebook.com", "fb.watch",
]);

export function parseVideoUrl(raw: string): { url: string; youtubeId: string } | null {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.username || u.password || u.port || !HOSTS.has(u.hostname.toLowerCase())) return null;
  let youtubeId = "";
  if (u.hostname === "youtu.be") youtubeId = u.pathname.slice(1);
  else if (u.hostname.endsWith("youtube.com")) youtubeId = u.searchParams.get("v") ?? u.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/)?.[1] ?? "";
  if (youtubeId && !/^[\w-]{6,20}$/.test(youtubeId)) return null;
  return { url: u.toString().slice(0, 500), youtubeId };
}

/** Miniature officielle d'une vidéo YouTube (16:9, sans bandes noires). Vimeo/Facebook : pas de miniature publique simple. */
export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
