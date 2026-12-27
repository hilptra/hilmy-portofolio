"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { MilestoneCatalog } from "@/components/milestones/milestone-catalog";
import {
  DeferredStageSlot,
  StageSlotPlaceholder,
} from "@/components/rpg/deferred-stage-slot";
import { RealmLandmarkBadge } from "@/components/rpg/realm-landmark-badge";
import { RpgTextMaskReveal } from "@/components/rpg/typography/rpg-text-mask-reveal";
import { getActivityContent } from "@/data/i18n/content";
import { useTranslations } from "@/lib/i18n/use-translations";

const ACTIVITY_STAGE_SLOT_CLASS =
  "relative h-20 sm:h-24 w-full -mb-1.5 select-none";

const ActivityHeroesStage = dynamic(
  () =>
    import("./activity-heroes-stage").then((mod) => mod.ActivityHeroesStage),
  {
    ssr: false,
    loading: () => (
      <StageSlotPlaceholder className={ACTIVITY_STAGE_SLOT_CLASS} />
    ),
  },
);

export function Activity() {
  const { locale, t } = useTranslations();
  const activity = getActivityContent(locale);

  return (
    <section
      id="activity"
      aria-labelledby="activity-title"
      className="relative overflow-x-clip bg-midnight-navy"
    >
      <ScrollReveal className="relative">
      {/* Integrated Meteor Night Ridge Pixel-Art Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-clip"
        aria-hidden="true"
      >
        <div className="sticky top-0 h-lvh w-full overflow-hidden">
          <Image
            src="/images/activity-meteors-bg.jpg"
            alt=""
            fill
            sizes="100vw"
            className="pixel-env-bg"
          />
          <div className="absolute inset-0 env-scrim-activity" />
          <div data-parallax="16" className="absolute inset-0">
            <span className="absolute top-16 left-[12%] w-1.5 h-1.5 bg-sunset-orange/80 animate-star-twinkle" />
            <span className="absolute top-28 right-[18%] w-2 h-2 bg-pixel-yellow/80 animate-star-twinkle" />
            <span className="hidden md:block absolute bottom-28 left-[16%] w-2 h-3 bg-sunset-orange/70 border border-midnight-navy animate-particle-bob" />
            <span className="hidden md:block absolute bottom-36 right-[14%] w-2 h-3 bg-pixel-yellow/70 border border-midnight-navy animate-particle-bob" />
          </div>
        </div>
      </div>

      <div className="relative z-10 container-page section-space">
        <MilestoneCatalog
          entries={activity.entries}
          dialogTitlePrefix={t.milestones.activityPrefix}
          accentTone="turquoise"
          scrubPreset="collection"
          topContent={
            <>
              <div
                data-scrub="up"
                className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-md md:mb-gutter-xl"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex flex-col gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-midnight-navy/85 border border-turquoise/40 rpg-shadow">
                    <h2
                      id="activity-title"
                      className="font-display text-display-lg text-warm-cream"
                    >
                      <RpgTextMaskReveal>{activity.title}</RpgTextMaskReveal>
                    </h2>
                  </div>
                  <RealmLandmarkBadge sectionId="activity" accent="turquoise" />
                </div>

                <span className="px-2.5 py-1 rounded-xs bg-deep-blue border border-turquoise/60 font-label text-label-sm text-turquoise">
                  {activity.eyebrow.toUpperCase()}
                </span>
              </div>

              <DeferredStageSlot
                placeholderClassName={ACTIVITY_STAGE_SLOT_CLASS}
              >
                <ActivityHeroesStage />
              </DeferredStageSlot>
            </>
          }
        />
      </div>
      </ScrollReveal>

      {/* Seamless Terrain Transition: Night Ridge into Moonlit Harbor */}
      <div className="pointer-events-none relative z-10 w-full" aria-hidden="true">
        <div className="h-3 w-full pixel-cobble-path border-t-2 border-midnight-navy" />
        <div className="h-5 w-full bg-midnight-navy/95 flex items-start justify-between px-6 sm:px-16">
          <span className="w-3 h-3 bg-turquoise/80 border border-midnight-navy -mt-2" />
          <span className="w-3 h-3 bg-pixel-yellow/80 border border-midnight-navy -mt-2" />
          <span className="w-3 h-3 bg-lavender/80 border border-midnight-navy -mt-2" />
        </div>
      </div>
    </section>
  );
}
