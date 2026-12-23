"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import {
  MOTION_ALLOWED_QUERY,
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_SCROLL,
  MOTION_STAGGER,
} from "@/lib/motion/motion-config";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
}

type RevealVariant = "up" | "left" | "right" | "scale";

function getFromVars(variant: RevealVariant): gsap.TweenVars {
  switch (variant) {
    case "left":
      return { x: -20, y: 0, scale: 1, opacity: 0 };
    case "right":
      return { x: 20, y: 0, scale: 1, opacity: 0 };
    case "scale":
      return { x: 0, y: 14, scale: 0.96, opacity: 0 };
    case "up":
    default:
      return { x: 0, y: MOTION_SCROLL.distance, scale: 0.985, opacity: 0 };
  }
}

/**
 * Scoped ScrollTrigger "Scroll Assembly" wrapper for portfolio sections.
 * - `[data-reveal]` elements assemble into place once on viewport entry
 *   (supports `"up"` | `"left"` | `"right"` | `"scale"`).
 * - `[data-reveal-group]` staggers `[data-reveal-item]` children under a
 *   single ScrollTrigger to keep trigger count low.
 * - `[data-parallax]` applies subtle desktop-only (`>= 1024px`) scrub depth
 *   to decorative layers.
 * Content remains visible in SSR HTML, when `Motion Off` is active, and when
 * `prefers-reduced-motion: reduce` is set.
 */
export function ScrollReveal({ children, className }: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const motionPaused = useGlobalMotionPaused();

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root || motionPaused) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION_ALLOWED_QUERY, () => {
        const singles = root.querySelectorAll<HTMLElement>("[data-reveal]");
        for (const element of singles) {
          const raw = element.dataset.reveal as RevealVariant | "" | undefined;
          const variant: RevealVariant =
            raw === "left" || raw === "right" || raw === "scale" ? raw : "up";

          gsap.fromTo(element, getFromVars(variant), {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: MOTION_DURATION.normal,
            ease: MOTION_EASE.editorial,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: element,
              start: MOTION_SCROLL.start,
              once: true,
            },
          });
        }

        const groups = root.querySelectorAll<HTMLElement>("[data-reveal-group]");
        for (const group of groups) {
          const items = group.querySelectorAll<HTMLElement>("[data-reveal-item]");
          if (items.length === 0) continue;

          const dir = (group.dataset.revealDir as RevealVariant | undefined) ?? "up";
          const staggerKey =
            group.dataset.revealStagger === "normal"
              ? MOTION_STAGGER.normal
              : MOTION_STAGGER.tight;

          gsap.fromTo(items, getFromVars(dir), {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: MOTION_DURATION.normal,
            stagger: staggerKey,
            ease: MOTION_EASE.editorial,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: group,
              start: MOTION_SCROLL.start,
              once: true,
            },
          });
        }
      });

      mm.add(`(min-width: 1024px) and ${MOTION_ALLOWED_QUERY}`, () => {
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
              clearProps: "transform",
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        }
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
