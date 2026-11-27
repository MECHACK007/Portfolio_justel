import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build autonome (.next/standalone) : simplifie le déploiement Node.js (Hostinger).
  // Pages statiques + une seule route dynamique : /api/contact (runtime Node.js).
  output: "standalone",
  images: {
    formats: ["image/avif", "image/webp"],
    // Images optimisées gardées 30 jours (au lieu de 60 s) : les visites suivantes, surtout en faible connexion, ne les retéléchargent pas
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    const cache = [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }];
    return [
      { source: "/images/:path*", headers: cache },
      { source: "/:file(logo|logo-mark).png", headers: cache },
    ];
  },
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
