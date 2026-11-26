import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import "./globals.css";
import { profile, siteUrl } from "@/lib/profile";
import Logo from "@/components/Logo";
import Preloader from "@/components/Preloader";
import RouteProgress from "@/components/RouteProgress";
import { preloaderGate } from "@/lib/site-state";
import LenisProvider from "@/components/LenisProvider";
import Navbar from "@/components/Navbar";
import FloatingContact from "@/components/FloatingContact";
import Footer from "@/components/Footer";
import MotionProvider from "@/components/MotionProvider";

// Polices auto-hébergées par next/font (aucune requête externe)
const fraunces = Bricolage_Grotesque({ variable: "--font-fraunces", subsets: ["latin"], display: "swap", weight: ["600","700","800"] });
const jakarta = Manrope({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });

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

export const viewport: Viewport = { themeColor: "#efe9ec", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${fraunces.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body className="min-h-svh antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-plum focus:px-4 focus:py-2 focus:text-blush"
        >
          Aller au contenu
        </a>
        <Preloader logo={<Logo size="lg" tone="light" />} name={profile.name} subtitle="Leader du numérique · Entrepreneure sociale" />
        <script dangerouslySetInnerHTML={{ __html: preloaderGate }} />
        <RouteProgress />
        <LenisProvider />
        <MotionProvider>
        <Navbar logo={<Logo size="sm" />} />
        {children}
        <Footer />
        <FloatingContact />
        </MotionProvider>
      </body>
    </html>
  );
}
