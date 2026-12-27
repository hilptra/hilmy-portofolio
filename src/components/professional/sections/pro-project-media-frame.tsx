"use client";

import Image from "next/image";
import { useRef } from "react";
import { useProTilt } from "@/components/professional/motion/use-pro-tilt";
import type { ProjectEntry } from "@/data/projects";

export interface ProjectMediaFrameProps {
  project: ProjectEntry;
  featuredLabel: string;
  motionPaused: boolean;
  sizes: string;
  fitViewport?: boolean;
  eager?: boolean;
}

/**
 * Editorial screenshot frame shared across Professional Mode project showcase
 * views and the lazily loaded case-study modal.
 */
export function ProjectMediaFrame({
  project,
  featuredLabel,
  motionPaused,
  sizes,
  fitViewport = false,
  eager = false,
}: ProjectMediaFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);

  useProTilt(frameRef, { resetKey: project.slug });

  if (!project.previewImage) return null;

  return (
    <div
      ref={frameRef}
      className={`group relative w-full border border-[var(--pro-hairline-strong)] bg-[var(--pro-surface-1)] ${
        motionPaused
          ? "transition-none"
          : "transition-colors duration-200 hover:border-[var(--pro-lime)]/55"
      }`}
    >
      <span
        aria-hidden="true"
        style={{
          opacity: "var(--pro-tilt-glow, 0)",
          background:
            "radial-gradient(420px circle at var(--pro-tilt-gx, 50%) var(--pro-tilt-gy, 50%), rgba(213, 243, 106, 0.06), transparent 65%)",
        }}
        className="pointer-events-none absolute inset-0 z-10"
      />
      {/* Non-overlapping editorial frame bar above screenshot so 100% of image remains unobstructed */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--pro-hairline)] bg-[var(--pro-near-black)] px-3.5 py-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--pro-ivory-subtle)] tabular-nums truncate">
          {project.index} · {project.title}
        </span>

        {project.featured ? (
          <span className="shrink-0 bg-[var(--pro-lime)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--pro-near-black)]">
            {featuredLabel}
          </span>
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center gap-1"
          >
            <span className="size-1.5 bg-[var(--pro-lime)]" />
            <span className="size-1.5 bg-[var(--pro-signal)]" />
          </span>
        )}
      </div>

      {/* Natural ~2:1 aspect + object-contain guarantees full uncropped website screenshot */}
      <div
        className={`relative w-full overflow-hidden bg-[var(--pro-surface-1)] ${
          fitViewport
            ? "h-[clamp(165px,calc(100svh-var(--pro-nav-height)-19.5rem),420px)]"
            : "aspect-[2/1]"
        }`}
      >
        <div data-project-visual className="relative h-full w-full">
          <Image
            src={project.previewImage}
            alt={`${project.title} — ${project.subtitle}`}
            fill
            sizes={sizes}
            loading={eager ? "eager" : undefined}
            className="object-contain object-center"
          />
        </div>
      </div>

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[var(--pro-lime)] ${
          motionPaused
            ? "transition-none"
            : "transition-[width,height] duration-200 group-hover:h-4 group-hover:w-4"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2 border-[var(--pro-signal)] ${
          motionPaused
            ? "transition-none"
            : "transition-[width,height] duration-200 group-hover:h-4 group-hover:w-4"
        }`}
      />
    </div>
  );
}
