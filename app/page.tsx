import Hero from "@/components/Hero";
import About from "@/components/About";
import Journey from "@/components/Journey";
import Stats from "@/components/Stats";
import Universes from "@/components/Universes";
import Techmakers from "@/components/Techmakers";
import Conferences from "@/components/Conferences";
import Impact from "@/components/Impact";
import Testimonials from "@/components/Testimonials";
import Gallery from "@/components/Gallery";
import Contact from "@/components/Contact";
import { links, profile, siteUrl } from "@/lib/profile";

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
      <Stats />
      <Universes />
      <Techmakers />
      <Conferences />
      <Impact />
      <Testimonials />
      <Gallery />
      <Contact />
    </main>
  );
}
