import Image from "next/image";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { MilestoneCatalog } from "@/components/milestones/milestone-catalog";
import { activityContent } from "@/data/activity";

export function Activity() {
  return (
    <section
      id="activity"
      aria-labelledby="activity-title"
      className="relative overflow-hidden bg-midnight-navy"
    >
      {/* Integrated Meteor Night Ridge Pixel-Art Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <Image
          src="/images/activity-meteors-bg.jpg"
          alt=""
          fill
          unoptimized
          sizes="100vw"
          className="pixel-env-bg"
        />
        <div className="absolute inset-0 env-scrim-activity" />
      </div>

      <ScrollReveal className="relative z-10 container-page section-space">
        <div
          data-reveal
          className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-xl"
        >
          <div className="inline-flex flex-col gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-midnight-navy/85 border border-turquoise/40 rpg-shadow">
            <h2
              id="activity-title"
              className="font-display text-display-lg text-warm-cream"
            >
              {activityContent.title}
            </h2>
          </div>

          <span className="px-2.5 py-1 rounded-xs bg-deep-blue border border-turquoise/60 font-label text-label-sm text-turquoise">
            {activityContent.eyebrow.toUpperCase()}
          </span>
        </div>

        <MilestoneCatalog
          entries={activityContent.entries}
          dialogTitlePrefix="ACTIVITY"
          accentTone="turquoise"
        />
      </ScrollReveal>
    </section>
  );
}
