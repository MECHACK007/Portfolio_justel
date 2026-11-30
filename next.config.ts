import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * CSP : sources limitées au site. 'unsafe-inline' reste nécessaire pour les scripts/styles en ligne
 * générés par Next.js sur des pages statiques (un nonce imposerait un rendu dynamique de tout le site).
 * Les vidéos YouTube sont chargées au clic dans une iframe (youtube-nocookie), d'où frame-src.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "media-src 'self' blob:",
  "frame-src https://www.youtube-nocookie.com https://player.vimeo.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const security = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
];

const nextConfig: NextConfig = {
  // Build autonome (.next/standalone) : simplifie le déploiement Node.js (Hostinger).
  output: "standalone",
  poweredByHeader: false,
  // Envoi d'images depuis les formulaires de l'admin (20 Mo max par image, contrôlé côté serveur).
  // proxyClientMaxBodySize : taille lue par le filtre proxy.ts sur /admin (10 Mo par défaut, sinon l'image serait tronquée).
  experimental: { serverActions: { bodySizeLimit: "25mb" }, proxyClientMaxBodySize: "25mb" },
  images: {
    formats: ["image/avif", "image/webp"],
    // Miniatures YouTube : téléchargées par le serveur du site (le navigateur ne contacte pas YouTube)
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
    // Images optimisées gardées 30 jours (au lieu de 60 s) : les visites suivantes, surtout en faible connexion, ne les retéléchargent pas
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    const cache = [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }];
    return [
      { source: "/:path*", headers: security },
      { source: "/images/:path*", headers: cache },
      { source: "/:file(logo|logo-mark).png", headers: cache },
    ];
  },
  // Les fichiers du dossier private/ (CV) sont inclus dans le build autonome
  outputFileTracingIncludes: { "/api/cv/download": ["./private/**/*"], "/api/admin/places": ["./server/data/places.json"] },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
