"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import { gsap } from "@/lib/motion/gsap";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";
import {
  MOTION_ALLOWED_QUERY,
  MOTION_EASE,
} from "@/lib/motion/motion-config";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface TrackedAssemblyEntry {
  anim: gsap.core.Tween | gsap.core.Timeline;
  targets: HTMLElement[];
  group?: HTMLElement;
}

interface TrackedAssemblyState {
  entries: TrackedAssemblyEntry[];
  targets: Set<HTMLElement>;
}

function createEmptyTrackedState(): TrackedAssemblyState {
  return { entries: [], targets: new Set() };
}

function clearInlineMotionStyles(targets: Iterable<HTMLElement>) {
  for (const el of targets) {
    if (el.style.opacity) el.style.removeProperty("opacity");
    if (el.style.transform) el.style.removeProperty("transform");
    if (el.style.willChange) el.style.removeProperty("will-change");
  }
}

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
  const motionDisabled = useRpgMotionDisabled();
  const mmRef = useRef<gsap.MatchMedia | null>(null);
  const trackedRef = useRef<TrackedAssemblyState>(createEmptyTrackedState());

  // Full GSAP context revert is reserved strictly for component unmount (and
  // React Strict Mode simulated unmount) so toggling Motion Off / reduced motion
  // does not run hundreds of interleaved clearProps + getComputedStyle passes.
  useIsomorphicLayoutEffect(() => {
    const tracked = trackedRef;
    return () => {
      mmRef.current?.revert();
      mmRef.current = null;
      tracked.current = createEmptyTrackedState();
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    if (motionDisabled) {
      const { entries, targets } = trackedRef.current;
      // Complete lifecycle flags for animations already in progress so finished
      // reveals do not replay if Motion On is later restored; leave pending
      // below-fold items unassembled so they can reveal naturally on scroll.
      for (let i = 0; i < entries.length; i += 1) {
        const entry = entries[i];
        const progress = entry.anim.progress();
        if (entry.anim.isActive() || (progress > 0 && progress < 1)) {
          for (let j = 0; j < entry.targets.length; j += 1) {
            entry.targets[j].dataset.assembled = "true";
          }
          if (entry.group) {
            entry.group.dataset.assembled = "true";
          }
        }
      }

      if (mmRef.current) {
        mmRef.current.kill();
        mmRef.current = null;
      }

      if (targets.size > 0) {
        clearInlineMotionStyles(targets);
        trackedRef.current = createEmptyTrackedState();
      }
      return;
    }

    if (mmRef.current) {
      mmRef.current.kill();
      mmRef.current = null;
    }

    const mm = gsap.matchMedia();
    mmRef.current = mm;

    const registerOneTimeAssembly = (isDesktop: boolean) => {
      const tracked = createEmptyTrackedState();
      trackedRef.current = tracked;

      // 1. Single one-time assembly blocks
      const singles = root.querySelectorAll<HTMLElement>("[data-scrub]");
      for (const element of singles) {
        if (element.dataset.assembled === "true") continue;

        const raw = element.dataset.scrub as ScrubVariant | "" | undefined;
        const variant: ScrubVariant =
          raw === "left" || raw === "right" || raw === "scale" ? raw : "up";

        const tween = gsap.fromTo(element, getSingleFromVars(variant, isDesktop), {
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
        tracked.entries.push({ anim: tween, targets: [element] });
        tracked.targets.add(element);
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
          tracked.entries.push({ anim: tl, targets: items, group });
          for (const item of items) tracked.targets.add(item);
          continue;
        }

        const tween = gsap.fromTo(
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
        tracked.entries.push({ anim: tween, targets: items, group });
        for (const item of items) tracked.targets.add(item);
      }

      // 3. Hero Archipelago: single batched depth-layered assembly (no scale
      //    re-rasterization on drop-shadow PNGs)
      const heroDepthEls = Array.from(
        root.querySelectorAll<HTMLElement>("[data-hero-depth]"),
      ).filter((el) => el.dataset.assembled !== "true");

      if (heroDepthEls.length > 0) {
        const tween = gsap.fromTo(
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
        tracked.entries.push({ anim: tween, targets: heroDepthEls });
        for (const el of heroDepthEls) tracked.targets.add(el);
      }
    };

    const registerEnvironmentScrub = (intensity: "desktop" | "tablet") => {
      const isDesktop = intensity === "desktop";

      // Hero scroll-out background depth separation (never animates HeroEntrance targets)
      const heroEnvEls = root.querySelectorAll<HTMLElement>("[data-hero-env-scrub]");
      for (const el of heroEnvEls) {
        gsap.fromTo(
          el,
          { yPercent: 0, scale: 1, opacity: 1 },
          {
            yPercent: isDesktop ? 14 : 8,
            scale: isDesktop ? 1.1 : 1.05,
            opacity: isDesktop ? 0.55 : 0.75,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          },
        );
        trackedRef.current.targets.add(el);
      }

      // Subtle realm backdrop depth scrub (transform only, separate from [data-parallax]).
      // Scale stays >= 1.14 on desktop (>= 1.07 on tablet) so ±yPercent never exposes edge bleed.
      const envScrubEls = root.querySelectorAll<HTMLElement>("[data-env-scrub]");
      const yShift = isDesktop ? 7 : 3.5;
      const startScale = isDesktop ? 1.18 : 1.1;
      const endScale = isDesktop ? 1.14 : 1.07;

      for (const el of envScrubEls) {
        gsap.fromTo(
          el,
          { yPercent: -yShift, scale: startScale },
          {
            yPercent: yShift,
            scale: endScale,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.75,
              invalidateOnRefresh: true,
            },
          },
        );
        trackedRef.current.targets.add(el);
      }
    };

    const registerDecorativeParallax = (intensity: "desktop" | "tablet") => {
      const factor = intensity === "desktop" ? 0.5 : 0.25;
      const parallaxEls = root.querySelectorAll<HTMLElement>("[data-parallax]");
      for (const el of parallaxEls) {
        const shift = Number(el.dataset.parallax ?? 28);
        if (!Number.isFinite(shift) || shift === 0) continue;

        gsap.fromTo(
          el,
          { y: -shift * factor },
          {
            y: shift * factor,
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
        trackedRef.current.targets.add(el);
      }
    };

    mm.add(`(min-width: 1024px) and ${MOTION_ALLOWED_QUERY}`, () => {
      registerOneTimeAssembly(true);
      registerEnvironmentScrub("desktop");
      registerDecorativeParallax("desktop");
    });

    mm.add(
      `(min-width: 640px) and (max-width: 1023px) and ${MOTION_ALLOWED_QUERY}`,
      () => {
        registerOneTimeAssembly(false);
        registerEnvironmentScrub("tablet");
        registerDecorativeParallax("tablet");
      },
    );

    mm.add(`(max-width: 639px) and ${MOTION_ALLOWED_QUERY}`, () => {
      registerOneTimeAssembly(false);
    });
  }, [motionDisabled]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
