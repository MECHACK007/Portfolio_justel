import Hero from "@/components/Hero";
import About from "@/components/About";
import Journey from "@/components/Journey";
import Leadership from "@/components/Leadership";
import Expertise from "@/components/Expertise";
import Realisations from "@/components/Realisations";
import Universes from "@/components/Universes";
import Ambassadrices from "@/components/Ambassadrices";
import Techmakers from "@/components/Techmakers";
import Conferences from "@/components/Conferences";
import Distinctions from "@/components/Distinctions";
import Partenaires from "@/components/Partenaires";
import Testimonials from "@/components/Testimonials";
import Gallery from "@/components/Gallery";
import Contact from "@/components/Contact";
import ScrollJump from "@/components/ScrollJump";
import { links, profile, siteUrl } from "@/shared/profile";

// Données structurées schema.org « Person »
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteUrl,
  jobTitle: profile.titles.join(", "),
  address: { "@type": "PostalAddress", addressLocality: "Brazzaville", addressCountry: "CG" },
  telephone: links.phoneDisplay,
  sameAs: [links.linkedin, links.facebook],
  description: profile.tagline,
};

export default function Home() {
  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <About />
      <Journey />
      <Leadership />
      <Techmakers />
      <Expertise />
      <Realisations />
      <Universes />
      <Ambassadrices id="ambassadrices-accueil" />
      <Conferences />
      <Distinctions />
      <Partenaires />
      <Testimonials />
      <Gallery />
      <Contact />
      <ScrollJump />
    </main>
  );
}
