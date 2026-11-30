import type { Metadata, Viewport } from "next";
import { Jost, Caveat } from "next/font/google";
import "../globals.css";
import { profile, siteUrl } from "@/shared/profile";
import Logo from "@/components/Logo";
import Preloader from "@/components/Preloader";
import RouteProgress from "@/components/RouteProgress";
import { preloaderGate } from "@/components/site-state";
import LenisProvider from "@/components/LenisProvider";
import Navbar from "@/components/Navbar";
import FloatingContact from "@/components/FloatingContact";
import Footer from "@/components/Footer";
import PageTracker from "@/components/PageTracker";
import MotionProvider from "@/components/MotionProvider";

// Polices auto-hébergées par next/font (aucune requête externe)
const jost = Jost({ variable: "--font-jost", subsets: ["latin"], display: "swap", weight: ["400", "500", "600", "700", "800"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"], display: "swap", weight: ["500", "700"] });

const title = `${profile.name} — ${profile.titles[0]} · ${profile.titles[1]}`;
const description = `${profile.name} : ${profile.titles.join(", ")}. Basée à ${profile.location}.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: siteUrl, siteName: profile.name, locale: "fr_FR", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#f1ede5", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${jost.variable} ${caveat.variable}`} suppressHydrationWarning>
      <body className="min-h-svh antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-plum focus:px-4 focus:py-2 focus:text-blush"
        >
          Aller au contenu
        </a>
        <Preloader logo={<Logo size="xl" />} name={profile.name} subtitle="Leader du numérique · Entrepreneure sociale" />
        <script dangerouslySetInnerHTML={{ __html: preloaderGate }} />
        <RouteProgress />
        <LenisProvider />
        <MotionProvider>
        <Navbar logo={<Logo size="md" />} />
        {children}
        <Footer />
        <FloatingContact />
        </MotionProvider>
        <PageTracker />
      </body>
    </html>
  );
}
