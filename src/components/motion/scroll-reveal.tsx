"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import {
  MOTION_ALLOWED_QUERY,
  MOTION_EASE,
} from "@/lib/motion/motion-config";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
}

type ScrubVariant = "up" | "left" | "right" | "scale";
type ScrubPreset =
  | "default"
  | "principles"
  | "pegboard"
  | "archipelago"
  | "timeline"
  | "collection"
  | "archive"
  | "portal-channels";

const SINGLE_ASSEMBLY_DURATION = 1.0;
const HERO_ASSEMBLY_DURATION = 1.1;
const HERO_STAGGER = 0.045;
const ASSEMBLY_START = "top 88%";

const STAGGERED_SECTION_PRESETS = new Set<ScrubPreset>([
  "timeline",
  "collection",
  "archive",
]);

function getGroupTiming(preset: ScrubPreset): {
  duration: number;
  stagger: number;
} {
  switch (preset) {
    case "pegboard":
      return { duration: 0.92, stagger: 0.055 };
    case "principles":
    case "portal-channels":
      return { duration: 0.98, stagger: 0.085 };
    case "timeline":
      return { duration: 0.56, stagger: 0.15 };
    case "collection":
      return { duration: 0.52, stagger: 0.13 };
    case "archive":
      return { duration: 0.52, stagger: 0.14 };
    case "archipelago":
    case "default":
    default:
      return { duration: 1.02, stagger: 0.08 };
  }
}

function getSingleFromVars(
  variant: ScrubVariant,
  isDesktop: boolean,
): gsap.TweenVars {
  const dist = isDesktop ? 24 : 14;
  switch (variant) {
    case "left":
      return {
        x: isDesktop ? -dist : 0,
        y: isDesktop ? 0 : dist,
        opacity: 0,
      };
    case "right":
      return {
        x: isDesktop ? dist : 0,
        y: isDesktop ? 0 : dist,
        opacity: 0,
      };
    case "scale":
      return { x: 0, y: dist * 0.65, scale: 0.96, opacity: 0 };
    case "up":
    default:
      return { x: 0, y: dist, opacity: 0 };
  }
}

function getItemOffsetX(
  preset: ScrubPreset,
  index: number,
  isDesktop: boolean,
): number {
  if (!isDesktop) {
    return preset === "pegboard" ? (index % 2 === 0 ? -6 : 6) : 0;
  }
  const sign = index % 2 === 0 ? -1 : 1;
  switch (preset) {
    case "principles":
      return sign * 18;
    case "pegboard":
      return ((index % 4) - 1.5) * 10;
    case "archipelago":
      return index === 0 ? 0 : sign * 16;
    case "timeline":
      return sign * 18;
    case "portal-channels":
      return (index - 1) * 16;
    case "collection":
    case "archive":
    case "default":
    default:
      return 0;
  }
}

function getItemOffsetY(preset: ScrubPreset, index: number): number {
  switch (preset) {
    case "pegboard":
      return 14 + (index % 3) * 4;
    case "timeline":
      return 16;
    case "collection":
    case "archive":
      return 18;
    case "principles":
      return 14;
    case "archipelago":
    case "portal-channels":
    case "default":
    default:
      return 18;
  }
}

/**
 * Scoped one-time ScrollTrigger assembly wrapper across all eight realms.
 * - Uses GPU-composited `translate3d` (`force3D: true`) + `opacity` without
 *   per-item `scale` re-rasterization on shadowed pixel cards/islands.
 * - Batches each `[data-scrub-group]` and Hero Archipelago into a single
 *   staggered tween instead of N individual tweens.
 * - Clears `transform`, `opacity`, and temporary `willChange` on completion,
 *   marking `data-assembled="true"` so reverse scroll, resize, and locale
 *   changes never replay or dismantle finished assemblies.
 */
export function ScrollReveal({ children, className }: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const motionPaused = useGlobalMotionPaused();

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      if (motionPaused) {
        const allAnimated = root.querySelectorAll<HTMLElement>(
          "[data-scrub], [data-scrub-item], [data-hero-depth]",
        );
        if (allAnimated.length > 0) {
          gsap.set(allAnimated, { clearProps: "transform,opacity,willChange" });
        }
        return;
      }

      const mm = gsap.matchMedia();

      const registerOneTimeAssembly = (isDesktop: boolean) => {
        // 1. Single one-time assembly blocks
        const singles = root.querySelectorAll<HTMLElement>("[data-scrub]");
        for (const element of singles) {
          if (element.dataset.assembled === "true") continue;

          const raw = element.dataset.scrub as ScrubVariant | "" | undefined;
          const variant: ScrubVariant =
            raw === "left" || raw === "right" || raw === "scale" ? raw : "up";

          gsap.fromTo(element, getSingleFromVars(variant, isDesktop), {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: SINGLE_ASSEMBLY_DURATION,
            ease: MOTION_EASE.editorial,
            force3D: true,
            clearProps: "transform,opacity,willChange",
            onStart: () => {
              element.style.willChange = "transform, opacity";
            },
            onComplete: () => {
              element.dataset.assembled = "true";
            },
            scrollTrigger: {
              trigger: element,
              start: ASSEMBLY_START,
              once: true,
            },
          });
        }

        // 2. Grouped one-time assembly: per-item staggered timeline for Quest/Activity/Certification,
        //    batched stagger tween for remaining grid/principle groups.
        const groups = root.querySelectorAll<HTMLElement>("[data-scrub-group]");
        for (const group of groups) {
          if (group.dataset.assembled === "true") continue;

          const items = Array.from(
            group.querySelectorAll<HTMLElement>("[data-scrub-item]"),
          ).filter((item) => item.dataset.assembled !== "true");
          if (items.length === 0) continue;

          const preset =
            (group.dataset.scrubPreset as ScrubPreset | undefined) ?? "default";
          const { duration, stagger } = getGroupTiming(preset);

          if (STAGGERED_SECTION_PRESETS.has(preset)) {
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: group,
                start: ASSEMBLY_START,
                once: true,
              },
              onComplete: () => {
                group.dataset.assembled = "true";
              },
            });

            items.forEach((item, idx) => {
              tl.fromTo(
                item,
                {
                  x: getItemOffsetX(preset, idx, isDesktop),
                  y: getItemOffsetY(preset, idx),
                  opacity: 0,
                },
                {
                  x: 0,
                  y: 0,
                  opacity: 1,
                  duration,
                  ease: MOTION_EASE.editorial,
                  force3D: true,
                  clearProps: "transform,opacity,willChange",
                  onStart: () => {
                    item.style.willChange = "transform, opacity";
                  },
                  onComplete: () => {
                    item.dataset.assembled = "true";
                  },
                },
                idx * stagger,
              );
            });
            continue;
          }

          gsap.fromTo(
            items,
            {
              x: (idx: number) => getItemOffsetX(preset, idx, isDesktop),
              y: (idx: number) => getItemOffsetY(preset, idx),
              opacity: 0,
            },
            {
              x: 0,
              y: 0,
              opacity: 1,
              duration,
              stagger,
              ease: MOTION_EASE.editorial,
              force3D: true,
              clearProps: "transform,opacity,willChange",
              onStart: () => {
                for (const item of items) {
                  item.style.willChange = "transform, opacity";
                }
              },
              onComplete: () => {
                group.dataset.assembled = "true";
                for (const item of items) {
                  item.dataset.assembled = "true";
                }
              },
              scrollTrigger: {
                trigger: group,
                start: ASSEMBLY_START,
                once: true,
              },
            },
          );
        }

        // 3. Hero Archipelago: single batched depth-layered assembly (no scale
        //    re-rasterization on drop-shadow PNGs)
        const heroDepthEls = Array.from(
          root.querySelectorAll<HTMLElement>("[data-hero-depth]"),
        ).filter((el) => el.dataset.assembled !== "true");

        if (heroDepthEls.length > 0) {
          gsap.fromTo(
            heroDepthEls,
            {
              y: (_idx: number, target: HTMLElement) => {
                const depth = Math.abs(Number(target.dataset.heroDepth ?? 16));
                return isDesktop ? Math.min(22, 6 + depth * 0.3) : 10;
              },
              opacity: 0,
            },
            {
              y: 0,
              opacity: 1,
              duration: HERO_ASSEMBLY_DURATION,
              stagger: HERO_STAGGER,
              ease: MOTION_EASE.editorial,
              force3D: true,
              clearProps: "transform,opacity,willChange",
              onStart: () => {
                for (const el of heroDepthEls) {
                  el.style.willChange = "transform, opacity";
                }
              },
              onComplete: () => {
                for (const el of heroDepthEls) {
                  el.dataset.assembled = "true";
                }
              },
            },
          );
        }
      };

      mm.add(`(min-width: 1024px) and ${MOTION_ALLOWED_QUERY}`, () => {
        registerOneTimeAssembly(true);

        // Decorative background parallax (non-assembly atmospheric layer)
        const parallaxEls = root.querySelectorAll<HTMLElement>("[data-parallax]");
        for (const el of parallaxEls) {
          const shift = Number(el.dataset.parallax ?? 18);
          if (!Number.isFinite(shift) || shift === 0) continue;

          gsap.fromTo(
            el,
            { y: -shift * 0.5 },
            {
              y: shift * 0.5,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        }
      });

      mm.add(`(max-width: 1023px) and ${MOTION_ALLOWED_QUERY}`, () => {
        registerOneTimeAssembly(false);
      });
    },
    { scope: containerRef, dependencies: [motionPaused], revertOnUpdate: true },
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
