"use client";

import Image from "next/image";
import { contactContent } from "@/data/contact";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { useTranslations } from "@/lib/i18n/use-translations";
import { HeroEntrance } from "./hero-entrance";
import { HeroControls, HeroIslandStage } from "./hero-island-stage";
import {
  renderRpgKeywords,
  type RpgKeywordEntry,
} from "@/components/rpg/typography/rpg-interactive-keyword";
import { RpgTypewriter } from "@/components/rpg/typography/rpg-typewriter";

const HERO_RPG_KEYWORDS: readonly RpgKeywordEntry[] = [
  {
    phrase: "frontend interfaces",
    imageSrc: "/images/web-preview/pakelagi.png",
    caption: "Pakelagi · Next.js",
    loreTag: "Frontend Quest · React & TS",
  },
  {
    phrase: "antarmuka frontend",
    imageSrc: "/images/web-preview/pakelagi.png",
    caption: "Pakelagi · Next.js",
    loreTag: "Frontend Quest · React & TS",
  },
  {
    phrase: "backend APIs",
    imageSrc: "/images/web-preview/city-library.png",
    caption: "City Library · Laravel",
    loreTag: "Backend Forge · REST API",
  },
  {
    phrase: "backend API",
    imageSrc: "/images/web-preview/city-library.png",
    caption: "City Library · Laravel",
    loreTag: "Backend Forge · REST API",
  },
];
import {
  HeroMotionProvider,
  HeroThorBadge,
} from "./hero-npcs";

const linkColors: Record<string, string> = {
  GitHub: "text-sky-blue hover:text-pixel-yellow",
  LinkedIn: "text-meadow-green hover:text-pixel-yellow",
};

export function Hero() {
  const { t } = useTranslations();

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
      className="relative flex flex-col overflow-hidden bg-midnight-navy hero-viewport-height"
    >
      <ScrollReveal className="relative flex flex-1 flex-col">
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

        {/* Distant Starry Sky */}
        <div data-parallax="16" className="absolute inset-0">
          <span className="absolute top-10 left-[8%] w-1.5 h-1.5 bg-warm-cream/80 animate-star-twinkle" />
          <span className="absolute top-20 left-[22%] w-2 h-2 bg-sky-blue/80 animate-star-twinkle" />
          <span className="absolute top-14 right-[18%] w-1.5 h-1.5 bg-pixel-yellow/90 animate-star-twinkle" />
          <span className="absolute top-32 right-[8%] w-2 h-2 bg-lavender/80 animate-star-twinkle" />
          <span className="absolute bottom-36 left-[12%] w-1.5 h-1.5 bg-turquoise/75 animate-star-twinkle" />
        </div>
      </div>

      <HeroMotionProvider>
        <div className="relative z-10 container-page flex flex-1 xl:flex-none xl:min-h-[calc(100svh-var(--header-height))] items-center pt-gutter-xl pb-gutter-xl md:pt-10 md:pb-10 xl:py-6">
          <div className="relative z-10 grid w-full grid-cols-12 gap-gutter-xl items-center">
            {/* Hero Copy (6 cols on lg) */}
            <HeroEntrance className="col-span-12 lg:col-span-6 flex flex-col items-start gap-gutter-lg xl:gap-7">
              <div
                data-hero-eyebrow
                className="relative inline-flex flex-wrap items-center gap-gutter-xs mt-gutter-md"
              >
                <HeroThorBadge />
                <HeroControls />
              </div>

            <div className="flex flex-col gap-gutter-sm xl:gap-3">
              <h1
                id="home-title"
                className="font-headline text-display-xl xl:text-[3.75rem] 2xl:text-[4.25rem] font-extrabold leading-[1.08] xl:leading-[1.05] tracking-tight text-warm-cream text-balance"
              >
                <span data-hero-line className="block">
                  {t.hero.eyebrowGreeting}
                </span>
              </h1>
              <p
                data-hero-line
                className="font-headline text-headline-lg xl:text-[1.75rem] 2xl:text-[1.875rem] font-bold leading-snug text-pixel-yellow text-pretty"
              >
                <RpgTypewriter words={t.hero.subtitleRoles} />
              </p>
            </div>

            <p
              data-hero-body
              className="font-body text-body-lg xl:text-[1.125rem] 2xl:text-[1.1875rem] font-normal leading-[1.6] xl:leading-[1.65] text-warm-cream/95 max-w-prose text-pretty"
            >
              {renderRpgKeywords(t.hero.description, HERO_RPG_KEYWORDS)}
            </p>

            <div
              data-hero-cta
              className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-gutter-md pt-gutter-xs w-full sm:w-auto"
            >
              <a
                href="#work"
                className="inline-flex min-h-12 xl:min-h-13.5 items-center justify-center gap-1.5 sm:gap-gutter-sm px-2 sm:px-gutter-lg xl:px-7 py-2.5 sm:py-3 xl:py-3.5 rounded-sm bg-pixel-yellow text-midnight-navy border-2 border-warm-cream rpg-shadow rpg-btn-press hover:bg-sunset-orange transition-colors duration-120 whitespace-nowrap"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  aria-hidden="true"
                  className="size-3.5 sm:size-4.5 shrink-0"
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
                <span className="font-label text-[11px] sm:text-label-lg xl:text-[0.9375rem] font-semibold">
                  {t.hero.exploreProjects}
                </span>
              </a>

              <a
                href="#contact"
                className="inline-flex min-h-12 xl:min-h-13.5 items-center justify-center gap-1.5 sm:gap-gutter-sm px-2 sm:px-gutter-lg xl:px-7 py-2.5 sm:py-3 xl:py-3.5 rounded-sm bg-dark-teal text-warm-cream border-2 border-turquoise rpg-shadow rpg-btn-press hover:bg-turquoise hover:text-midnight-navy transition-colors duration-120 whitespace-nowrap"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  aria-hidden="true"
                  className="size-3.5 sm:size-4.5 shrink-0"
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
                <span className="font-label text-[11px] sm:text-label-lg xl:text-[0.9375rem] font-semibold">
                  {t.hero.getInTouch}
                </span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-1 px-3 py-1 lg:py-2 xl:px-4 xl:py-2.5 rounded-sm bg-deep-blue border-2 border-outline-variant rpg-shadow w-full">
              <span className="font-label text-label-sm text-on-surface-variant">
                {t.hero.linksLabel}
              </span>
              {quickLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  className={`inline-flex min-h-11 min-w-11 lg:min-h-8 lg:min-w-0 items-center justify-center gap-1.5 font-label text-label-md transition-colors duration-120 ${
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

          {/* Hero Voxel Archipelago World Showcase (6 cols on lg) */}
          <HeroIslandStage />
        </div>
      </div>
      </HeroMotionProvider>

      {/* Seamless Terrain Transition: Grassy Island Cliff Edge & Waterfall */}
      <div className="pointer-events-none relative z-10 mt-auto w-full" aria-hidden="true">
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
      </ScrollReveal>
    </section>
  );
}
