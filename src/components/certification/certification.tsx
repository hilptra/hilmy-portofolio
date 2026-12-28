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
import { getCertificationContent } from "@/data/i18n/content";
import { useTranslations } from "@/lib/i18n/use-translations";

const CERTIFICATION_STAGE_SLOT_CLASS =
  "relative h-20 sm:h-24 w-full -mb-1.5 select-none";

const CertificationHeroesStage = dynamic(
  () =>
    import("./certification-heroes-stage").then(
      (mod) => mod.CertificationHeroesStage,
    ),
  {
    ssr: false,
    loading: () => (
      <StageSlotPlaceholder className={CERTIFICATION_STAGE_SLOT_CLASS} />
    ),
  },
);

export function Certification() {
  const { locale, t } = useTranslations();
  const certification = getCertificationContent(locale);

  return (
    <section
      id="certification"
      aria-labelledby="certification-title"
      className="relative overflow-x-clip bg-midnight-navy"
    >
      <ScrollReveal className="relative">
      {/* Integrated Moonlit Harbor Pixel-Art Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-clip"
        aria-hidden="true"
      >
        <div className="sticky top-0 h-lvh w-full overflow-hidden md:relative md:h-full">
          <Image
            src="/images/certification-harbor-bg.jpg"
            alt=""
            fill
            sizes="100vw"
            className="pixel-env-bg"
          />
          <div className="absolute inset-0 env-scrim-certification" />
          <div data-parallax="28" className="absolute inset-0">
            <span className="absolute top-14 left-[14%] w-1.5 h-1.5 bg-lavender/85 animate-star-twinkle" />
            <span className="absolute top-24 right-[16%] w-2 h-2 bg-turquoise/80 animate-star-twinkle" />
            <span className="hidden md:block absolute bottom-24 left-[10%] w-2.5 h-4 bg-lavender/70 border border-warm-cream/40 animate-particle-bob" />
            <span className="hidden md:block absolute bottom-32 right-[12%] w-2.5 h-4 bg-pixel-yellow/70 border border-warm-cream/40 animate-particle-bob" />
          </div>
        </div>
      </div>

      <div className="relative z-10 container-page section-space">
        <MilestoneCatalog
          entries={certification.entries}
          dialogTitlePrefix={t.milestones.certificationPrefix}
          accentTone="lavender"
          scrubPreset="archive"
          topContent={
            <>
              <div
                data-scrub="up"
                className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-md md:mb-gutter-xl"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex flex-col gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-midnight-navy/85 border border-lavender/40 rpg-shadow">
                    <h2
                      id="certification-title"
                      className="font-display text-display-lg text-warm-cream"
                    >
                      <RpgTextMaskReveal>{certification.title}</RpgTextMaskReveal>
                    </h2>
                  </div>
                  <RealmLandmarkBadge sectionId="certification" accent="lavender" />
                </div>

                <span className="px-2.5 py-1 rounded-xs bg-deep-blue border border-lavender/60 font-label text-label-sm text-lavender">
                  {certification.eyebrow.toUpperCase()}
                </span>
              </div>

              <DeferredStageSlot
                placeholderClassName={CERTIFICATION_STAGE_SLOT_CLASS}
              >
                <CertificationHeroesStage />
              </DeferredStageSlot>
            </>
          }
        />
      </div>
      </ScrollReveal>

      {/* Seamless Terrain Transition: Crystal Archive Harbor into Warp Portal */}
      <div className="pointer-events-none relative z-10 w-full" aria-hidden="true">
        <div className="h-3 w-full pixel-cobble-path border-t-2 border-midnight-navy" />
        <div className="h-5 w-full bg-midnight-navy/95 flex items-start justify-between px-6 sm:px-16">
          <span className="w-3 h-3 bg-lavender/80 border border-midnight-navy -mt-2" />
          <span className="w-3 h-3 bg-turquoise/80 border border-midnight-navy -mt-2" />
          <span className="w-3 h-3 bg-pixel-yellow/80 border border-midnight-navy -mt-2" />
        </div>
      </div>
    </section>
  );
}
