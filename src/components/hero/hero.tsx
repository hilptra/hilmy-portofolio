import Image from "next/image";
import { contactContent } from "@/data/contact";
import { HeroEntrance } from "./hero-entrance";
import { HeroIslandStage } from "./hero-island-stage";
import {
  HeroGroundStage,
  HeroMotionProvider,
  HeroSkyStage,
  HeroThorBadge,
} from "./hero-npcs";

const linkColors: Record<string, string> = {
  GitHub: "text-sky-blue hover:text-pixel-yellow",
  LinkedIn: "text-meadow-green hover:text-pixel-yellow",
};

export function Hero() {
  const quickLinks = [
    ...contactContent.channels.filter(
      (channel) => channel.label === "GitHub" || channel.label === "LinkedIn",
    ),
    contactContent.primaryEmail,
  ];

  return (
    <section
      id="home"
      aria-labelledby="home-title"
      className="relative overflow-hidden bg-midnight-navy"
    >
      {/* Integrated Pixel-Art Sky & Distant Floating Islands */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <Image
          src="/images/hero-sky-bg.png"
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          className="pixel-env-bg"
        />
        <div className="absolute inset-0 env-scrim-hero" />

        {/* Distant Starry Sky & Pixel Crescent Moon */}
        <div className="absolute inset-0">
          <span className="absolute top-10 left-[8%] w-1.5 h-1.5 bg-warm-cream/80 animate-star-twinkle" />
          <span className="absolute top-20 left-[22%] w-2 h-2 bg-sky-blue/80 animate-star-twinkle" />
          <span className="absolute top-14 right-[18%] w-1.5 h-1.5 bg-pixel-yellow/90 animate-star-twinkle" />
          <span className="absolute top-32 right-[8%] w-2 h-2 bg-lavender/80 animate-star-twinkle" />
          <span className="absolute bottom-36 left-[12%] w-1.5 h-1.5 bg-turquoise/75 animate-star-twinkle" />

          {/* Pixel Crescent Moon */}
          <div className="hidden md:block absolute top-12 right-[10%] w-12 h-12 rounded-sm bg-pixel-yellow/90 border-2 border-warm-cream/60 rpg-shadow">
            <div className="absolute top-1 right-1 w-7 h-7 bg-midnight-navy rounded-sm" />
          </div>

          {/* Distant Miniature Floating Island (Left) */}
          <div className="hidden lg:block absolute bottom-28 left-6 opacity-75">
            <div className="w-24 h-3 bg-meadow-green border-t-2 border-warm-cream/40" />
            <div className="w-20 h-4 mx-2 bg-dark-teal border-x-2 border-b-2 border-midnight-navy" />
            <div className="w-10 h-3 mx-7 bg-dark-indigo" />
          </div>

          {/* Distant Miniature Floating Island (Right) */}
          <div className="hidden lg:block absolute bottom-44 right-6 opacity-70">
            <div className="w-20 h-3 bg-turquoise border-t-2 border-warm-cream/40" />
            <div className="w-16 h-4 mx-2 bg-deep-blue border-x-2 border-b-2 border-midnight-navy" />
            <div className="w-2 h-14 mx-9 bg-sky-blue/45" />
          </div>
        </div>

        {/* Mid-layer Drifting Pixel Clouds & Crystals */}
        <div className="absolute inset-0">
          <div className="absolute top-16 left-[14%] flex items-end animate-drift-cloud">
            <span className="w-10 h-4 bg-deep-blue/90 border-t-2 border-sky-blue/40" />
            <span className="w-14 h-6 bg-deep-blue/90 border-t-2 border-warm-cream/35 -ml-2" />
            <span className="w-8 h-4 bg-deep-blue/90 border-t-2 border-sky-blue/40 -ml-2" />
          </div>
          <div className="absolute top-28 right-[28%] flex items-end animate-drift-cloud">
            <span className="w-8 h-3 bg-dark-indigo/90 border-t-2 border-lavender/40" />
            <span className="w-12 h-5 bg-dark-indigo/90 border-t-2 border-warm-cream/30 -ml-1" />
          </div>
          <div className="absolute bottom-28 left-[42%] w-3 h-4 bg-turquoise/80 border border-warm-cream/60 animate-particle-bob" />
          <div className="absolute top-40 left-[48%] w-2.5 h-3 bg-pixel-yellow/80 border border-warm-cream/60 animate-particle-bob" />
        </div>
      </div>

      <HeroMotionProvider>
        <div className="relative z-10 container-page pt-gutter-xl pb-gutter-xl md:pt-12 md:pb-12">
          {/* Living NPC Sky Layer: Iron Man flying across the hero sky */}
          <HeroSkyStage />

          <div className="relative z-10 grid grid-cols-12 gap-gutter-xl items-center">
            {/* Hero Copy (6 cols on lg) */}
            <HeroEntrance className="col-span-12 lg:col-span-6 flex flex-col items-start gap-gutter-lg">
              <div data-hero-eyebrow className="relative inline-flex mt-gutter-md">
                <HeroThorBadge />
                <span
                  role="status"
                  className="inline-flex items-center gap-gutter-sm px-gutter-md py-1.5 rounded-full bg-dark-teal text-meadow-green border-2 border-meadow-green"
                >
                  <span
                    className="w-2 h-2 rounded-full bg-meadow-green"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-sm">
                    AVAILABLE FOR COLLABORATION
                  </span>
                </span>
              </div>

            <div className="flex flex-col gap-gutter-sm">
              <h1
                id="home-title"
                className="font-display text-display-xl text-warm-cream text-balance"
              >
                <span data-hero-line className="block">
                  Hi, I&apos;m Hilmy Putra
                </span>
              </h1>
              <p
                data-hero-line
                className="font-headline text-headline-lg font-semibold text-pixel-yellow"
              >
                Information Systems Student &amp; Full-Stack Developer
              </p>
            </div>

            <p
              data-hero-body
              className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty"
            >
              Information Systems student and Full-Stack Developer crafting
              maintainable web applications, structured architectures, and
              interactive digital experiences.
            </p>

            <div
              data-hero-cta
              className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs"
            >
              <a
                href="#work"
                className="inline-flex min-h-12 items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-sm bg-pixel-yellow text-midnight-navy border-2 border-warm-cream rpg-shadow rpg-btn-press hover:bg-sunset-orange transition-colors duration-120"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 5H15V13H3V5Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M6.5 7.5V10.5M5 9H8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <rect x="11" y="7.5" width="1.5" height="1.5" fill="currentColor" />
                  <rect x="12.5" y="9" width="1.5" height="1.5" fill="currentColor" />
                </svg>
                <span className="font-label text-label-lg font-semibold">
                  Explore Projects
                </span>
              </a>

              <a
                href="#contact"
                className="inline-flex min-h-12 items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-sm bg-dark-teal text-warm-cream border-2 border-turquoise rpg-shadow rpg-btn-press hover:bg-turquoise hover:text-midnight-navy transition-colors duration-120"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 4L7 2.5L11 4L15 2.5V14L11 15.5L7 14L3 15.5V4Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M7 2.5V14M11 4V15.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>
                <span className="font-label text-label-lg font-semibold">
                  Get in Touch
                </span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md px-3 py-2 rounded-sm bg-deep-blue border-2 border-outline-variant rpg-shadow w-full">
              <span className="font-label text-label-sm text-on-surface-variant">
                LINKS:
              </span>
              {quickLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  className={`inline-flex min-h-8 items-center gap-1.5 font-label text-label-md transition-colors duration-120 ${
                    linkColors[link.label] ??
                    "text-candy-pink hover:text-pixel-yellow"
                  }`}
                >
                  <span>{link.label}</span>
                  {link.external && <span aria-hidden="true">↗</span>}
                </a>
              ))}
            </div>
          </HeroEntrance>

          {/* Hero Voxel 3D World Showcase (6 cols on lg) */}
          <HeroIslandStage />
        </div>

        {/* Living NPC Ground & Web-Swing Stage: Spider-Man roaming */}
        <HeroGroundStage />
      </div>
      </HeroMotionProvider>

      {/* Seamless Terrain Transition: Grassy Island Cliff Edge & Waterfall */}
      <div className="pointer-events-none relative z-10 w-full" aria-hidden="true">
        <div className="h-3 w-full pixel-grass-ledge border-t-2 border-warm-cream/30" />
        <div className="h-8 w-full bg-dark-teal/95 flex items-start justify-between px-6 sm:px-12">
          <div className="flex items-end gap-2 -mt-2">
            <span className="w-3 h-3 bg-coral-red border border-midnight-navy" />
            <span className="w-2 h-2 bg-pixel-yellow border border-midnight-navy" />
            <span className="hidden sm:inline-block w-10 h-3 bg-warm-cream/20 border-t border-sky-blue/40 ml-4" />
          </div>
          <div className="flex gap-1 h-10 -mt-1">
            <span className="w-3 h-full bg-sky-blue/75" />
            <span className="w-4 h-full bg-turquoise/85" />
            <span className="w-2 h-full bg-warm-cream/70" />
          </div>
          <div className="flex items-end gap-3 -mt-2">
            <span className="hidden sm:inline-block w-10 h-3 bg-warm-cream/20 border-t border-sky-blue/40 mr-4" />
            <span className="w-3 h-4 bg-meadow-green border border-midnight-navy" />
            <span className="w-2 h-3 bg-turquoise border border-midnight-navy" />
          </div>
        </div>
      </div>
    </section>
  );
}
