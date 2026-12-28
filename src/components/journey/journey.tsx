"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import {
  DeferredStageSlot,
  StageSlotPlaceholder,
} from "@/components/rpg/deferred-stage-slot";
import { RealmLandmarkBadge } from "@/components/rpg/realm-landmark-badge";
import { RpgTextMaskReveal } from "@/components/rpg/typography/rpg-text-mask-reveal";
import { getJourneyEntries } from "@/data/i18n/content";
import { useTranslations } from "@/lib/i18n/use-translations";
import { JourneyTimeline } from "./journey-timeline";

const JOURNEY_STAGE_SLOT_CLASS =
  "pointer-events-none relative h-16 w-full mb-gutter-lg z-20";

const JourneyGuardiansStage = dynamic(
  () =>
    import("./journey-guardians-stage").then(
      (mod) => mod.JourneyGuardiansStage,
    ),
  {
    ssr: false,
    loading: () => (
      <StageSlotPlaceholder className={JOURNEY_STAGE_SLOT_CLASS} />
    ),
  },
);

export function Journey() {
  const { locale, t } = useTranslations();
  const entries = getJourneyEntries(locale);

  return (
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="relative overflow-hidden bg-dark-teal"
    >
      <ScrollReveal className="relative">
      {/* Integrated Forest Pixel-Art Backdrop & Pine Silhouettes */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <Image
          src="/images/journey-forest-bg.png"
          alt=""
          fill
          unoptimized
          sizes="100vw"
          data-env-scrub
          className="pixel-env-bg"
        />
        <div className="absolute inset-0 env-scrim-quests" />
        <div
          data-parallax="30"
          className="absolute inset-x-0 bottom-0 container-page flex items-end justify-between opacity-50"
        >
          <div className="hidden md:flex items-end gap-2">
            <div className="w-4 h-12 bg-meadow-green border border-midnight-navy" />
            <div className="w-5 h-16 bg-turquoise border border-midnight-navy" />
            <div className="w-3 h-8 bg-meadow-green border border-midnight-navy" />
          </div>
          <div className="hidden md:flex items-end gap-3">
            <div className="w-3 h-9 bg-meadow-green border border-midnight-navy" />
            <div className="w-5 h-14 bg-turquoise border border-midnight-navy" />
            <div className="w-4 h-10 bg-meadow-green border border-midnight-navy" />
          </div>
        </div>
      </div>

      <div className="relative z-10 container-page section-space">
        <div
          data-scrub="up"
          className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-xl"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex flex-col gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-midnight-navy/85 border border-sunset-orange/40 rpg-shadow">
              <h2
                id="journey-title"
                className="font-display text-display-lg text-warm-cream"
              >
                <RpgTextMaskReveal>{t.journey.sectionTitle}</RpgTextMaskReveal>
              </h2>
            </div>
            <RealmLandmarkBadge sectionId="journey" accent="sunset-orange" />
          </div>

          <span className="px-2.5 py-1 rounded-xs bg-deep-blue border border-meadow-green/60 font-label text-label-sm text-meadow-green">
            {t.journey.trailBadge}
          </span>
        </div>

        <DeferredStageSlot placeholderClassName={JOURNEY_STAGE_SLOT_CLASS}>
          <JourneyGuardiansStage />
        </DeferredStageSlot>

        <JourneyTimeline entries={entries} />
      </div>
      </ScrollReveal>

      {/* Seamless Terrain Transition: Cliffside Overlook & Sky-Bridge Pier */}
      <div className="pointer-events-none relative z-10 w-full" aria-hidden="true">
        <div className="h-3 w-full pixel-cobble-path border-t-2 border-midnight-navy" />
        <div className="h-6 w-full bg-midnight-navy/95 flex items-start justify-between px-6 sm:px-14">
          <span className="hidden sm:inline-block w-16 h-3 bg-warm-cream/20 border-t border-sky-blue/40 -mt-1" />
          <div className="flex items-center gap-1 -mt-2 mx-auto sm:mx-0">
            <span className="w-3 h-3 bg-pixel-yellow border border-midnight-navy" />
            <span className="w-16 h-2 pixel-bridge-planks border border-midnight-navy" />
            <span className="w-3 h-3 bg-pixel-yellow border border-midnight-navy" />
          </div>
          <span className="hidden sm:inline-block w-16 h-3 bg-warm-cream/20 border-t border-lavender/40 -mt-1" />
        </div>
      </div>
    </section>
  );
}
