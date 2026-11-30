import type { Metadata, Viewport } from "next";
import { Jost } from "next/font/google";
import "../globals.css";
import { databaseReady } from "@/server/services/system";

const jost = Jost({ variable: "--font-jost", subsets: ["latin"], display: "swap", weight: ["400", "500", "600", "700", "800"] });

// Espace admin : jamais indexé, aucun lien depuis les pages publiques hormis le petit cadenas du pied de page.
export const metadata: Metadata = {
  title: { default: "Espace admin", template: "%s — Espace admin" },
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};
export const viewport: Viewport = { themeColor: "#f1ede5", width: "device-width", initialScale: 1 };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={jost.variable}>
      <body className="min-h-svh bg-blush antialiased">
        {databaseReady() ? (
          children
        ) : (
          <main className="mx-auto max-w-xl px-5 py-24">
            <h1 className="text-2xl font-extrabold">Base de données non configurée</h1>
            <p className="mt-3 text-plum/75">Renseignez DATABASE_URL (voir README) puis lancez les migrations pour activer l&apos;espace admin.</p>
          </main>
        )}
      </body>
    </html>
  );
}
