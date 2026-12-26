"use client";

import Image from "next/image";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { MilestoneCatalog } from "@/components/milestones/milestone-catalog";
import { getActivityContent } from "@/data/i18n/content";
import { useTranslations } from "@/lib/i18n/use-translations";
import { ActivityHeroesStage } from "./activity-heroes-stage";

export function Activity() {
  const { locale, t } = useTranslations();
  const activity = getActivityContent(locale);

  return (
    <section
      id="activity"
      aria-labelledby="activity-title"
      className="relative overflow-x-clip bg-midnight-navy"
    >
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
        </div>
      </div>

      <ScrollReveal className="relative z-10 container-page section-space">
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
                <div className="inline-flex flex-col gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-midnight-navy/85 border border-turquoise/40 rpg-shadow">
                  <h2
                    id="activity-title"
                    className="font-display text-display-lg text-warm-cream"
                  >
                    {activity.title}
                  </h2>
                </div>

                <span className="px-2.5 py-1 rounded-xs bg-deep-blue border border-turquoise/60 font-label text-label-sm text-turquoise">
                  {activity.eyebrow.toUpperCase()}
                </span>
              </div>

              <ActivityHeroesStage />
            </>
          }
        />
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
