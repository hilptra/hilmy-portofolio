"use client";

import Image from "next/image";
import { useRef } from "react";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { useTranslations } from "@/lib/i18n/use-translations";
import {
  HeroCtaGroup,
  HeroDescription,
  HeroRoleWriter,
  HeroSocialLinks,
} from "./hero-copy-parts";
import { HeroEntrance } from "./hero-entrance";
import { HeroControls, HeroIslandStage } from "./hero-island-stage";
import { useHeroScrollTransformation } from "./use-hero-scroll-transformation";
import {
  HeroMotionProvider,
  HeroThorBadge,
} from "./hero-npcs";

export function Hero() {
  const { t } = useTranslations();
  const sectionRef = useRef<HTMLElement>(null);

  useHeroScrollTransformation(sectionRef);

  return (
    <section
      ref={sectionRef}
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
        <div data-hero-env-scrub className="absolute inset-0">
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
        </div>

        {/* Distant Starry Sky */}
        <div data-parallax="32" className="absolute inset-0">
          <span className="absolute top-10 left-[8%] w-1.5 h-1.5 bg-warm-cream/80 animate-star-twinkle" />
          <span className="absolute top-20 left-[22%] w-2 h-2 bg-sky-blue/80 animate-star-twinkle" />
          <span className="absolute top-14 right-[18%] w-1.5 h-1.5 bg-pixel-yellow/90 animate-star-twinkle" />
          <span className="absolute top-32 right-[8%] w-2 h-2 bg-lavender/80 animate-star-twinkle" />
          <span className="absolute bottom-36 left-[12%] w-1.5 h-1.5 bg-turquoise/75 animate-star-twinkle" />
        </div>
      </div>

      <HeroMotionProvider>
        <div className="relative z-10 container-page flex flex-1 min-h-[calc(100svh-var(--header-height))] items-center pt-4 pb-12 sm:pt-4 sm:pb-16 lg:pt-2 lg:pb-20 xl:pt-2 xl:pb-24">
          <div className="grid w-full grid-cols-12 gap-y-8 lg:gap-x-gutter-xl items-center">
            {/* Hero Copy (Left: 6 cols on lg) */}
            <div data-hero-story-copy className="col-span-12 lg:col-span-6">
              <HeroEntrance className="flex flex-col items-start gap-gutter-lg xl:gap-7">
                {/* Eyebrow: Hero Sprites & Motion Control */}
                <div
                  data-hero-eyebrow
                  className="relative inline-flex flex-wrap items-center gap-gutter-xs"
                >
                  <HeroThorBadge />
                  <HeroControls />
                </div>

                {/* Display Greeting & Role */}
                <div className="space-y-gutter-sm">
                  <h1
                    id="home-title"
                    className="font-headline text-[2rem] sm:text-[2.5rem] lg:text-[2.375rem] xl:text-[3.125rem] 2xl:text-[3.375rem] font-bold leading-[1.1] xl:leading-[1.08] tracking-[-0.01em] text-warm-cream text-balance"
                  >
                    <span data-hero-line className="block">
                      {t.hero.eyebrowGreeting}
                    </span>
                  </h1>
                  <HeroRoleWriter words={t.hero.subtitleRoles} />
                </div>

                <HeroDescription description={t.hero.description} />
                <div className="mt-gutter-md flex flex-col items-start gap-gutter-lg xl:gap-7 w-full">
                  <HeroCtaGroup
                    exploreLabel={t.hero.exploreProjects}
                    contactLabel={t.hero.getInTouch}
                  />
                  <HeroSocialLinks linksLabel={t.hero.linksLabel} />
                </div>
              </HeroEntrance>
            </div>

            {/* Hero Voxel Archipelago World Showcase (Right: 6 cols on lg) */}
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
