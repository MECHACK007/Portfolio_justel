import { links, profile } from "@/shared/profile";
import ContactForm from "./ContactForm";
import ScrollReveal from "./ScrollReveal";

/** Contact : gros appel à l'action (WhatsApp, appel, email, réseaux) + formulaire. */
export default function Contact() {
  const secondary = [
    { label: `Appeler ${links.phoneDisplay}`, href: links.phoneHref },
    { label: "Email", href: `mailto:${links.email}` },
    { label: "LinkedIn", href: links.linkedin, external: true },
    { label: "Facebook", href: links.facebook, external: true },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20 bg-petal/50 py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
        <ScrollReveal>
          <p className="mb-2 font-script text-3xl font-bold leading-none text-rose-deep sm:text-4xl">Contact</p>
          <h2 id="contact-title" className="font-display text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
            Parlons de votre projet.
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-plum/75">
            Conférence, formation, collaboration : écrivez-moi, je réponds rapidement. Basée à {profile.location}.
          </p>
          <a
            href={links.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary mt-8 !px-8 !py-4"
          >
            Écrire sur WhatsApp <span aria-hidden="true">↗</span>
          </a>
          <ul className="mt-6 flex flex-wrap gap-3">
            {secondary.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  {...(s.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="btn btn-ghost !px-5 !py-2.5 !text-sm"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <ContactForm />
        </ScrollReveal>
      </div>
    </section>
  );
}
