"use client";

import Image from "next/image";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { MilestoneCatalog } from "@/components/milestones/milestone-catalog";
import { getCertificationContent } from "@/data/i18n/content";
import { useTranslations } from "@/lib/i18n/use-translations";
import { CertificationHeroesStage } from "./certification-heroes-stage";

export function Certification() {
  const { locale, t } = useTranslations();
  const certification = getCertificationContent(locale);

  return (
    <section
      id="certification"
      aria-labelledby="certification-title"
      className="relative overflow-x-clip bg-midnight-navy"
    >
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
        </div>
      </div>

      <ScrollReveal className="relative z-10 container-page section-space">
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
                <div className="inline-flex flex-col gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-midnight-navy/85 border border-lavender/40 rpg-shadow">
                  <h2
                    id="certification-title"
                    className="font-display text-display-lg text-warm-cream"
                  >
                    {certification.title}
                  </h2>
                </div>

                <span className="px-2.5 py-1 rounded-xs bg-deep-blue border border-lavender/60 font-label text-label-sm text-lavender">
                  {certification.eyebrow.toUpperCase()}
                </span>
              </div>

              <CertificationHeroesStage />
            </>
          }
        />
      </ScrollReveal>
    </section>
  );
}
