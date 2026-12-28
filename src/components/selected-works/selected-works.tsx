"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { CollectiblePickup } from "@/components/rpg/collectible-pickup";
import {
  DeferredStageSlot,
  StageSlotPlaceholder,
} from "@/components/rpg/deferred-stage-slot";
import { RealmLandmarkBadge } from "@/components/rpg/realm-landmark-badge";
import { RpgTextMaskReveal } from "@/components/rpg/typography/rpg-text-mask-reveal";
import { getProjects } from "@/data/i18n/content";
import { useTranslations } from "@/lib/i18n/use-translations";
import { ProjectShowcase } from "./project-showcase";

const PROJECTS_STAGE_SLOT_CLASS =
  "pointer-events-none relative h-16 w-full mb-gutter-lg z-20";

const ProjectsPatrolStage = dynamic(
  () =>
    import("./projects-patrol-stage").then((mod) => mod.ProjectsPatrolStage),
  {
    ssr: false,
    loading: () => (
      <StageSlotPlaceholder className={PROJECTS_STAGE_SLOT_CLASS} />
    ),
  },
);

export function SelectedWorks() {
  const { locale, t } = useTranslations();
  const projects = getProjects(locale);

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="relative overflow-hidden bg-midnight-navy"
    >
      <ScrollReveal className="relative">
      {/* Integrated Archipelago Pixel-Art Backdrop, Sky & Drifting Clouds */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <Image
          src="/images/projects-archipelago-bg.png"
          alt=""
          fill
          unoptimized
          sizes="100vw"
          data-env-scrub
          className="pixel-env-bg"
        />
        <div className="absolute inset-0 env-scrim-projects" />
        <div className="absolute inset-0">
          <span className="absolute top-12 left-[10%] w-1.5 h-1.5 bg-warm-cream/80 animate-star-twinkle" />
          <span className="absolute top-28 right-[14%] w-2 h-2 bg-pixel-yellow/80 animate-star-twinkle" />
          <span className="absolute bottom-24 left-[20%] w-1.5 h-1.5 bg-turquoise/80 animate-star-twinkle" />
        </div>
        <div data-parallax="40" className="absolute inset-0">
          <div className="animate-drift-cloud absolute top-16 left-12 w-24 h-4 bg-deep-blue border-t-2 border-sky-blue/40" />
          <div className="animate-drift-cloud absolute top-36 right-20 w-28 h-4 bg-dark-indigo border-t-2 border-lavender/40" />
        </div>
      </div>

      <div className="relative z-10 container-page section-space">
        <div
          data-scrub="up"
          className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-xl"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex flex-col gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-midnight-navy/85 border border-pixel-yellow/40 rpg-shadow">
              <h2
                id="work-title"
                className="font-display text-display-lg text-warm-cream"
              >
                <RpgTextMaskReveal>{t.projects.sectionTitle}</RpgTextMaskReveal>
              </h2>
            </div>
            <RealmLandmarkBadge sectionId="work" accent="pixel-yellow" />
          </div>

          <CollectiblePickup id="mjolnir-fragment" />
        </div>

        <DeferredStageSlot placeholderClassName={PROJECTS_STAGE_SLOT_CLASS}>
          <ProjectsPatrolStage />
        </DeferredStageSlot>

        <ProjectShowcase projects={projects} />
      </div>
      </ScrollReveal>

      {/* Seamless Terrain Transition: Floating Stone-Rune Steps into Adventure Path */}
      <div className="pointer-events-none relative z-10 w-full" aria-hidden="true">
        <div className="h-3 w-full pixel-cobble-path border-t-2 border-midnight-navy" />
        <div className="h-5 w-full bg-dark-teal/95 flex items-center justify-between px-6 sm:px-16">
          <span className="w-3 h-3 bg-lavender/80 border border-midnight-navy -mt-2" />
          <span className="w-3 h-3 bg-pixel-yellow/80 border border-midnight-navy -mt-2" />
          <span className="w-3 h-3 bg-turquoise/80 border border-midnight-navy -mt-2" />
        </div>
      </div>
    </section>
  );
}
