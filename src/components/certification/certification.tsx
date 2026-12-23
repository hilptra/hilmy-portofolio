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
      className="relative overflow-hidden bg-midnight-navy"
    >
      {/* Integrated Moonlit Harbor Pixel-Art Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <Image
          src="/images/certification-harbor-bg.jpg"
          alt=""
          fill
          unoptimized
          sizes="100vw"
          className="pixel-env-bg"
        />
        <div className="absolute inset-0 env-scrim-certification" />
      </div>

      <ScrollReveal className="relative z-10 container-page section-space">
        <div
          data-scrub="up"
          className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-xl"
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

        <MilestoneCatalog
          entries={certification.entries}
          dialogTitlePrefix={t.milestones.certificationPrefix}
          accentTone="lavender"
          scrubPreset="archive"
        />
      </ScrollReveal>
    </section>
  );
}
