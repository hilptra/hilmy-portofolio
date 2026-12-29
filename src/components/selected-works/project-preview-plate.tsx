"use client";

import Image from "next/image";
import type { ProjectEntry } from "@/data/projects";

export const PROJECT_CARD_THEMES = [
  {
    border: "border-pixel-yellow/80 hover:border-pixel-yellow",
    plateBorder: "border-pixel-yellow/50",
    accentText: "text-pixel-yellow",
    dotBg: "bg-pixel-yellow",
  },
  {
    border: "border-sunset-orange/80 hover:border-sunset-orange",
    plateBorder: "border-sunset-orange/50",
    accentText: "text-sunset-orange",
    dotBg: "bg-sunset-orange",
  },
  {
    border: "border-candy-pink/80 hover:border-candy-pink",
    plateBorder: "border-candy-pink/50",
    accentText: "text-candy-pink",
    dotBg: "bg-candy-pink",
  },
  {
    border: "border-meadow-green/80 hover:border-meadow-green",
    plateBorder: "border-meadow-green/50",
    accentText: "text-meadow-green",
    dotBg: "bg-meadow-green",
  },
] as const;

export type ProjectCardTheme = (typeof PROJECT_CARD_THEMES)[number];

interface ProjectPreviewPlateProps {
  project: ProjectEntry;
  theme: ProjectCardTheme;
  variant: "card" | "modal";
  featuredLabel: string;
  previewAlt: string;
  animateWipe?: boolean;
}

/**
 * Pixel RPG specification plate or raster preview surface shared by ProjectShowcase
 * cards and its lazily loaded detail modal.
 */
export function ProjectPreviewPlate({
  project,
  theme,
  variant,
  featuredLabel,
  previewAlt,
  animateWipe = false,
}: ProjectPreviewPlateProps) {
  const isModal = variant === "modal";
  const wipeClass = animateWipe
    ? isModal
      ? "rpg-plate-wipe-stepped"
      : "rpg-plate-wipe"
    : "";

  if (project.previewImage) {
    return (
      <div
        className={`relative w-full bg-midnight-navy border-b-2 ${theme.plateBorder} overflow-hidden aspect-2/1 ${
          isModal ? "rounded-sm border-2 max-h-85" : ""
        }`}
      >
        <div className={`relative h-full w-full ${wipeClass}`}>
          <Image
            src={project.previewImage}
            alt={previewAlt}
            fill
            sizes={
              isModal
                ? "(max-width: 768px) 95vw, 640px"
                : "(max-width: 767px) 95vw, (max-width: 1023px) 46vw, 30vw"
            }
            className={`object-contain object-center ${isModal ? "" : "rpg-plate-img"}`}
          />
        </div>

        {/* Subtle RPG region badge overlay */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-xs border border-outline-variant bg-midnight-navy/90 px-2 py-0.5 font-label text-[11px] ${theme.accentText}`}
          >
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-xs ${theme.dotBg}`}
            />
            REGION {project.index}
          </span>
          {project.featured && (
            <span className="rounded-xs bg-pixel-yellow px-1.5 py-0.5 font-label text-[11px] font-semibold leading-none text-midnight-navy">
              {featuredLabel}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full bg-midnight-navy pixel-grid-bg border-b-2 ${theme.plateBorder} flex flex-col justify-between overflow-hidden ${
        isModal
          ? "rounded-sm border-2 p-4 sm:p-5 min-h-37.5 sm:min-h-45"
          : "aspect-16/10 p-3.5"
      }`}
    >
      {/* Retro cartridge / window top bar */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/70">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`size-2 rounded-xs ${theme.dotBg}`}
          />
          <span className={`font-label text-label-sm ${theme.accentText}`}>
            REGION {project.index}
          </span>
        </div>

        {project.featured ? (
          <span className="px-1.5 py-0.5 rounded-xs bg-pixel-yellow text-midnight-navy font-label text-[11px] font-semibold leading-none">
            {featuredLabel}
          </span>
        ) : (
          <span className="font-label text-[11px] text-turquoise truncate max-w-[55%] text-right">
            {project.status}
          </span>
        )}
      </div>

      {/* Center visual title / focus */}
      <div className={`my-auto py-2 flex flex-col gap-1 ${wipeClass}`}>
        <p
          className={`font-headline font-semibold tracking-normal leading-[1.32] text-warm-cream ${
            isModal ? "text-headline-lg sm:text-display-md" : "text-headline-md"
          } line-clamp-2`}
        >
          {project.subtitle}
        </p>
        {isModal && (
          <p className="font-body text-body-sm text-on-surface-variant">
            {project.projectFocus}
          </p>
        )}
      </div>

      {/* Bottom pixel scanline bar */}
      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-2 pt-1.5 border-t border-outline-variant/50"
      >
        <span className="font-label text-[11px] text-on-surface-variant/85 truncate">
          {project.technologies.slice(0, 2).join(" · ")}
        </span>
        <span className={`font-label text-[11px] ${theme.accentText}`}>
          {project.liveUrl ? "LIVE" : "REPO"}
        </span>
      </div>
    </div>
  );
}
