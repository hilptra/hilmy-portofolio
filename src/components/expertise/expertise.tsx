"use client";

import Image from "next/image";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { getExpertiseContent } from "@/data/i18n/content";
import { useTranslations } from "@/lib/i18n/use-translations";
import { TechExplorer } from "./tech-explorer";

export function Expertise() {
  const { locale } = useTranslations();
  const expertise = getExpertiseContent(locale);

  return (
    <section
      id="expertise"
      aria-labelledby="expertise-title"
      className="relative overflow-x-clip bg-midnight-navy"
    >
      <ScrollReveal className="relative">
      {/* Integrated Workshop Pixel-Art Backdrop, Rafters & Hanging Arcane Lamps */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <Image
          src="/images/skills-workshop-bg.png"
          alt=""
          fill
          unoptimized
          sizes="100vw"
          data-env-scrub
          className="pixel-env-bg"
        />
        <div className="absolute inset-0 env-scrim-skills" />
        <div className="relative h-2 w-full bg-dark-indigo border-b-2 border-outline-variant/60" />
        <div data-parallax="34" className="container-page flex items-start justify-between opacity-80">
          <div className="flex flex-col items-center">
            <span className="w-0.5 h-6 bg-outline" />
            <span className="w-5 h-3 bg-pixel-yellow border border-midnight-navy" />
          </div>
          <div className="hidden md:flex flex-col items-center">
            <span className="w-0.5 h-8 bg-outline" />
            <span className="w-5 h-3 bg-turquoise border border-midnight-navy" />
          </div>
          <div className="flex flex-col items-center">
            <span className="w-0.5 h-6 bg-outline" />
            <span className="w-5 h-3 bg-sunset-orange border border-midnight-navy" />
          </div>
        </div>
      </div>

      <div className="relative z-10 container-page pt-12 pb-8 sm:py-16 lg:py-24">
        <TechExplorer
          categories={expertise.categories}
          allDescription={expertise.allCategoryDescription}
        />
      </div>
      </ScrollReveal>

      {/* Seamless Terrain Transition: Workshop Threshold into Project Archipelago */}
      <div className="pointer-events-none relative z-10 w-full" aria-hidden="true">
        <div className="h-3 w-full pixel-grass-ledge border-t-2 border-midnight-navy" />
        <div className="h-6 w-full bg-midnight-navy/95 flex items-start justify-between px-6 sm:px-16">
          <div className="flex gap-2 -mt-2">
            <span className="w-3 h-4 bg-meadow-green border border-midnight-navy" />
            <span className="w-2 h-3 bg-pixel-yellow border border-midnight-navy" />
          </div>
          <div className="flex gap-2 -mt-2">
            <span className="w-2 h-3 bg-sunset-orange border border-midnight-navy" />
            <span className="w-3 h-4 bg-turquoise border border-midnight-navy" />
          </div>
        </div>
      </div>
    </section>
  );
}
