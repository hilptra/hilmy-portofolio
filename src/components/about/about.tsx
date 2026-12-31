"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef } from "react";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { CollectiblePickup } from "@/components/rpg/collectible-pickup";
import { useRpgTilt } from "@/components/rpg/motion/use-rpg-tilt";
import {
  DeferredStageSlot,
  StageSlotPlaceholder,
} from "@/components/rpg/deferred-stage-slot";
import { RealmLandmarkBadge } from "@/components/rpg/realm-landmark-badge";
import {
  renderRpgKeywords,
  type RpgKeywordEntry,
} from "@/components/rpg/typography/rpg-interactive-keyword";
import { RpgSplitReveal } from "@/components/rpg/typography/rpg-split-reveal";
import { RpgTextMaskReveal } from "@/components/rpg/typography/rpg-text-mask-reveal";
import { RpgBlurReveal } from "@/components/rpg/typography/rpg-blur-reveal";

const ABOUT_RPG_KEYWORDS: readonly RpgKeywordEntry[] = [
  {
    phrase: "hands-on projects",
    imageSrc: "/images/web-preview/gamevo.png",
    caption: "Gamevo · Full-Stack",
    loreTag: "Lore Archive · Production",
  },
  {
    phrase: "proyek nyata",
    imageSrc: "/images/web-preview/gamevo.png",
    caption: "Gamevo · Full-Stack",
    loreTag: "Lore Archive · Production",
  },
];
import { getAboutContent } from "@/data/i18n/content";
import { useTranslations } from "@/lib/i18n/use-translations";
import { AboutCharacterCard } from "./about-character-card";
import { PlayerProfileSheet } from "./player-profile-sheet";

const ABOUT_STAGE_SLOT_CLASS =
  "pointer-events-none absolute -top-14 inset-x-0 h-14 z-20";

const AboutSpidermanStage = dynamic(
  () =>
    import("./about-spiderman-stage").then((mod) => mod.AboutSpidermanStage),
  {
    ssr: false,
    loading: () => <StageSlotPlaceholder className={ABOUT_STAGE_SLOT_CLASS} />,
  },
);

const principleBorders = [
  "border-sky-blue",
  "border-turquoise",
  "border-coral-red",
] as const;

const principleBadges = [
  "bg-sky-blue text-midnight-navy",
  "bg-turquoise text-midnight-navy",
  "bg-coral-red text-midnight-navy",
] as const;

function AboutPrincipleCard({
  index,
  title,
  summary,
  borderClass,
  badgeClass,
}: {
  index: string;
  title: string;
  summary: string;
  borderClass: string;
  badgeClass: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  useRpgTilt(cardRef, {
    maxTilt: 7.5,
    perspective: 520,
    hoverScale: 1.02,
    smoothing: 0.22,
  });

  return (
    <div data-scrub-item className="flex">
      <div
        ref={cardRef}
        data-pixel-frame
        className={`w-full rounded bg-deep-blue border-2 ${borderClass} rpg-tilt-card rpg-tilt-card-compact p-3 sm:p-3.5 flex items-start gap-3`}
      >
        <span aria-hidden="true" className="rpg-tilt-highlight" />
        <span
          className={`w-8 h-8 rounded-sm ${badgeClass} flex items-center justify-center shrink-0 font-label text-label-sm font-semibold`}
        >
          {index}
        </span>
        <div>
          <h3 className="font-display text-headline-md font-semibold tracking-[0.01em] text-warm-cream">
            <RpgSplitReveal>{title}</RpgSplitReveal>
          </h3>
          <p className="font-body text-body-sm text-on-surface-variant">
            {summary}
          </p>
        </div>
      </div>
    </div>
  );
}

export function About() {
  const { locale, t } = useTranslations();
  const aboutContent = getAboutContent(locale);
  const bioPanelRef = useRef<HTMLElement>(null);
  const philosophyBoxRef = useRef<HTMLDivElement>(null);

  useRpgTilt(bioPanelRef, { highlightOnly: true });
  useRpgTilt(philosophyBoxRef, {
    maxTilt: 5,
    perspective: 820,
    hoverScale: 1.012,
    smoothing: 0.18,
  });

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative overflow-hidden bg-dark-teal"
    >
      <ScrollReveal className="relative">
      {/* Integrated Village Pixel-Art Backdrop, Architecture & Pine Horizon */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <Image
          src="/images/about-village-bg.png"
          alt=""
          fill
          unoptimized
          sizes="100vw"
          data-env-scrub
          className="pixel-env-bg"
        />
        <div className="absolute inset-0 env-scrim-about" />
        <div data-parallax="30" className="container-page pt-6 flex items-end justify-between opacity-55">
          {/* Pixel Village Cottage Silhouette (Left) */}
          <div className="hidden md:flex items-end gap-3">
            <div className="w-4 h-10 bg-meadow-green/60 border border-midnight-navy" />
            <div className="flex flex-col items-center">
              <div className="w-16 h-4 bg-coral-red/70 border border-midnight-navy" />
              <div className="w-14 h-9 bg-deep-blue border border-midnight-navy flex items-center justify-around px-1">
                <span className="w-3 h-3 bg-pixel-yellow/80" />
                <span className="w-3 h-4 bg-sunset-orange/70 self-end" />
              </div>
            </div>
          </div>
          {/* Village Lantern & Pine Silhouette (Right) */}
          <div className="hidden md:flex items-end gap-4">
            <div className="w-2 h-8 bg-outline-variant relative">
              <span className="absolute -top-2 -left-1 w-4 h-3 bg-pixel-yellow/80" />
            </div>
            <div className="w-5 h-12 bg-meadow-green/55 border border-midnight-navy" />
            <div className="w-4 h-8 bg-turquoise/50 border border-midnight-navy" />
          </div>
        </div>
      </div>

      <div className="relative z-10 container-page py-10 sm:py-12 lg:py-11">
        <div
          data-scrub="up"
          className="flex flex-wrap items-center justify-between gap-gutter-md mb-5 lg:mb-6"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex flex-col gap-gutter-xs px-gutter-md py-1.5 rounded bg-midnight-navy/85 border border-turquoise/40 rpg-shadow">
              <h2
                id="about-title"
                className="font-display text-display-lg text-warm-cream"
              >
                <RpgTextMaskReveal>{t.about.sectionTitle}</RpgTextMaskReveal>
              </h2>
            </div>
            <RealmLandmarkBadge sectionId="about" accent="turquoise" />
          </div>

          <CollectiblePickup id="spider-token" />
        </div>

        <div className="grid grid-cols-12 gap-4 lg:gap-5 items-stretch">
          {/* Character Avatar Card (4 cols) */}
          <AboutCharacterCard
            roleValue={aboutContent.sidebar.roleValue}
            educationValue={aboutContent.sidebar.educationValue}
            explorationValue={aboutContent.sidebar.explorationValue}
          />

          {/* Biography & Philosophy Dialogue Panel (8 cols) */}
          <div className="col-span-12 lg:col-span-8 mt-14 sm:mt-16 lg:mt-0 flex flex-col gap-3.5 lg:gap-4">
            <article
              ref={bioPanelRef}
              data-scrub="right"
              className="relative rounded bg-deep-blue border-2 border-sunset-orange rpg-shadow rpg-tilt-card p-4 sm:p-5 flex flex-col gap-3"
            >
              <span aria-hidden="true" className="rpg-tilt-highlight z-0!" />
              <DeferredStageSlot placeholderClassName={ABOUT_STAGE_SLOT_CLASS}>
                <AboutSpidermanStage />
              </DeferredStageSlot>
              <div className="relative z-1 flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-sunset-orange">
                  {t.about.biographyLabel}
                </span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                  className="text-pixel-yellow shrink-0"
                >
                  <path
                    d="M3 4.5C3 3.95 3.45 3.5 4 3.5H9.5V16.5H4C3.45 16.5 3 16.05 3 15.5V4.5ZM10.5 3.5H16C16.55 3.5 17 3.95 17 4.5V15.5C17 16.05 16.55 16.5 16 16.5H10.5V3.5Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>

              {aboutContent.paragraphs.map((paragraph, idx) => (
                <p
                  key={paragraph}
                  className={
                    idx === 0
                      ? "relative z-1 font-body text-body-lg leading-relaxed text-warm-cream text-pretty"
                      : "relative z-1 font-body text-body-md leading-relaxed text-on-surface-variant text-pretty"
                  }
                >
                  {renderRpgKeywords(paragraph, ABOUT_RPG_KEYWORDS)}
                </p>
              ))}

              {/* Philosophy Box (Warm Cream Highlight Panel) */}
              <div
                ref={philosophyBoxRef}
                data-pixel-frame
                className="relative z-20 mt-0.5 p-3 rounded-sm bg-warm-cream text-midnight-navy border-2 border-coral-red rpg-tilt-card flex items-start gap-3"
              >
                <span aria-hidden="true" className="rpg-tilt-highlight" />
                <span
                  aria-hidden="true"
                  className="w-7 h-7 rounded-xs bg-coral-red text-warm-cream flex items-center justify-center shrink-0 mt-0.5 font-display text-base"
                >
                  &ldquo;
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-deep-blue">
                    {t.about.engineeringFocusLabel}
                  </span>
                  <p className="font-body text-body-md text-midnight-navy">
                    <RpgBlurReveal>
                      {aboutContent.headlineLines.join(" ")}
                    </RpgBlurReveal>
                  </p>
                </div>
              </div>
            </article>

            {/* Core Principles & Exploration (2x2 Grid) */}
            <div
              data-scrub-group
              data-scrub-preset="principles"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1"
            >
              {aboutContent.principles.map((principle, idx) => (
                <AboutPrincipleCard
                  key={principle.index}
                  index={principle.index}
                  title={principle.title}
                  summary={principle.summary}
                  borderClass={principleBorders[idx] ?? "border-sky-blue"}
                  badgeClass={
                    principleBadges[idx] ?? "bg-sky-blue text-midnight-navy"
                  }
                />
              ))}

              <AboutPrincipleCard
                index="04"
                title={aboutContent.sidebar.explorationLabel}
                summary={aboutContent.sidebar.explorationValue}
                borderClass="border-lavender"
                badgeClass="bg-lavender text-midnight-navy"
              />
            </div>
          </div>
        </div>

        <PlayerProfileSheet />
      </div>
      </ScrollReveal>

      {/* Seamless Terrain Transition: Village Cobblestone Path into Tech Workshop */}
      <div className="pointer-events-none relative z-10 w-full" aria-hidden="true">
        <div className="h-3 w-full pixel-cobble-path border-t-2 border-midnight-navy" />
        <div className="h-6 w-full bg-midnight-navy/95 flex items-center justify-between px-6 sm:px-16">
          <div className="flex items-center gap-2 -mt-3">
            <span className="w-4 h-3 bg-sunset-orange/80 border border-midnight-navy" />
            <span className="w-10 h-1.5 bg-turquoise/70" />
          </div>
          <span className="w-3 h-3 bg-pixel-yellow/80 border border-midnight-navy -mt-2" />
          <div className="flex items-center gap-2 -mt-3">
            <span className="w-10 h-1.5 bg-sky-blue/70" />
            <span className="w-4 h-3 bg-turquoise/80 border border-midnight-navy" />
          </div>
        </div>
      </div>
    </section>
  );
}
