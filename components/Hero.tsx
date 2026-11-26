import Image from "next/image";
import { profile } from "@/lib/profile";
import Reveal from "./Reveal";
import ContactTrigger from "./ContactTrigger";

/** Mot du titre qui monte depuis un masque (CSS pur). */
function W({ i, children, grad = false }: { i: number; children: React.ReactNode; grad?: boolean }) {
  return (
    <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
      <span className={`word inline-block ${grad ? "grad-text" : ""}`} style={{ "--d": `${i * 0.1}s` } as React.CSSProperties}>
        {children}
      </span>
    </span>
  );
}

const P = "/images/justel/";
const avatars = ["wtm-ambassador.jpg", "womancode-break.jpg", "digielles.jpg"];

/** Hero : identité (nom, titres, accroche, citation) à gauche, portrait à droite, bandes croisées. */
export default function Hero() {
  const { hero } = profile;
  const bandA = [...hero.keywords, ...hero.keywords, ...hero.keywords, ...hero.keywords];
  const bandB = [...hero.bands, ...hero.bands, ...hero.bands, ...hero.bands];

  return (
    <>
      <section id="top" className="relative overflow-hidden px-5 pb-6 pt-28 sm:px-8 sm:pt-36">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="blob absolute -right-32 top-10 h-[30rem] w-[30rem] rounded-full bg-rose-soft/40 blur-3xl" />
          <div className="blob absolute -left-40 top-[15%] h-[26rem] w-[26rem] rounded-full bg-gold/20 blur-3xl [animation-delay:-7s]" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
          {/* Texte */}
          <div className="order-2 lg:order-1">
            <Reveal>
              <p className="mb-6 inline-flex items-center gap-3 rounded-full bg-white/50 py-1.5 pl-2 pr-5 text-sm font-medium text-plum/80 shadow-sm ring-1 ring-plum/10 backdrop-blur">
                <span className="flex" aria-hidden="true">
                  {avatars.map((a) => (
                    <Image key={a} src={`${P}${a}`} alt="" width={36} height={36} className="-ml-3 h-9 w-9 rounded-full border-2 border-blush object-cover first:ml-0" />
                  ))}
                </span>
                <span>
                  {hero.trustPrefix} <strong className="text-plum">{hero.trustValue}</strong> {hero.trustSuffix}
                </span>
              </p>
            </Reveal>

            <h1 className="font-display text-[2.9rem] font-extrabold uppercase leading-[0.98] tracking-[-0.02em] sm:text-7xl lg:text-[min(5.6vw,6.2rem)]">
              <span className="block">
                <W i={0}>Do-Justel</W>
              </span>
              <span className="block">
                <W i={1} grad>
                  Pianda
                </W>
              </span>
            </h1>

            <Reveal delay={0.45} className="mt-6">
              <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm font-semibold text-plum/85 sm:text-base" aria-label="Titres">
                {profile.titles.map((t, i) => (
                  <li key={t} className="flex items-center gap-3">
                    {t}
                    {i < profile.titles.length - 1 && (
                      <span aria-hidden="true" className="text-rose-deep">
                        •
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.6} className="mt-6 max-w-xl">
              <p className="text-base leading-relaxed text-plum/80 sm:text-lg">{profile.tagline}</p>
            </Reveal>

            <Reveal delay={0.72} className="mt-7 max-w-xl">
              <blockquote className="border-l-4 border-rose-deep pl-5 font-display text-lg font-semibold leading-snug sm:text-xl">
                « {profile.quote} »
              </blockquote>
            </Reveal>

            <Reveal delay={0.85} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ContactTrigger className="btn btn-primary px-8 py-4 text-base shadow-lg shadow-rose-deep/30">{hero.primaryCta}</ContactTrigger>
              <a href={hero.secondaryHref} className="btn btn-ghost px-8 py-4 text-base">
                {hero.secondaryCta}
              </a>
            </Reveal>
          </div>

          {/* Photo à droite */}
          <Reveal delay={0.2} className="order-1 mx-auto w-full max-w-[15rem] sm:max-w-sm lg:order-2 lg:max-w-md">
            <div className="relative">
              <div aria-hidden="true" className="absolute inset-0 translate-x-4 translate-y-4 rounded-t-[999px] rounded-b-[2rem] border-2 border-rose-deep/50 sm:translate-x-6 sm:translate-y-6" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-plum shadow-2xl shadow-plum/30">
                <Image src={hero.photo} alt={hero.photoAlt} fill priority sizes="(min-width: 1024px) 28rem, 90vw" className="object-cover" style={{ objectPosition: "66% 40%" }} />
              </div>

              <div aria-hidden="true" className="absolute -left-5 top-8 h-24 w-24 sm:-left-10 sm:h-32 sm:w-32">
                <div className="spin-slow grid h-full w-full place-items-center rounded-full bg-plum shadow-xl">
                  <svg viewBox="0 0 100 100" className="h-full w-full">
                    <defs>
                      <path id="badge-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                    </defs>
                    <text fill="#efe9ec" fontSize="7.2" fontWeight="600" className="uppercase">
                      <textPath href="#badge-circle" textLength="228" lengthAdjust="spacing">
                        {hero.badge}
                      </textPath>
                    </text>
                  </svg>
                </div>
                <span className="absolute inset-0 grid place-items-center text-xl text-gold">✦</span>
              </div>

              <p className="float-y absolute -right-3 bottom-24 hidden items-center gap-2 rounded-2xl bg-blush px-4 py-2.5 text-sm font-semibold shadow-xl shadow-plum/15 sm:flex lg:-right-8">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-rose-deep" />
                {hero.chips[0].label}
              </p>
              <p className="float-y absolute -left-6 bottom-10 hidden items-center gap-2 rounded-2xl bg-blush px-4 py-2.5 text-sm font-semibold shadow-xl shadow-plum/15 [animation-delay:-2.5s] sm:flex lg:-left-10">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-gold" />
                {hero.chips[1].label}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Deux bandes croisées */}
      <div className="relative z-10 -mt-4 h-40 overflow-hidden sm:-mt-6 sm:h-52" aria-label="Domaines d'expertise et chiffres clés">
        <div className="band marquee absolute inset-x-[-5%] top-1/2 w-[110%] -translate-y-[85%] -rotate-[3deg] bg-gradient-to-r from-[#ff2e8b] to-[#ff7a4d] py-3.5 text-white shadow-xl">
          <ul className="marquee-track items-center gap-8 pr-8">
            {bandA.map((k, i) => (
              <li key={i} aria-hidden={i >= hero.keywords.length} className="flex items-center gap-8 font-display text-xl font-bold sm:text-3xl">
                {k}
                <span aria-hidden="true">✳</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="band marquee absolute inset-x-[-5%] top-1/2 w-[110%] -translate-y-[5%] rotate-[3deg] bg-plum py-3.5 text-blush shadow-xl">
          <ul className="marquee-track band-track-rev items-center gap-8 pr-8">
            {bandB.map((k, i) => (
              <li key={i} aria-hidden={i >= hero.bands.length} className="flex items-center gap-8 font-display text-xl font-bold sm:text-3xl">
                {k}
                <span aria-hidden="true" className="text-gold">
                  ✦
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
