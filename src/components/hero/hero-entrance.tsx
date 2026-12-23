"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import {
  MOTION_ALLOWED_QUERY,
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
} from "@/lib/motion/motion-config";

interface HeroEntranceProps {
  children: ReactNode;
  className?: string;
}

/**
 * Runs a single scoped GSAP entrance sequence on the Hero editorial column.
 * Content remains visible by default in SSR HTML and when reduced motion is
 * active; `gsap.matchMedia()` reverts all inline styles if the preference
 * changes or on unmount.
 */
export function HeroEntrance({ children, className }: HeroEntranceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const motionPaused = useGlobalMotionPaused();

  useGSAP(
    () => {
      if (motionPaused) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION_ALLOWED_QUERY, () => {
        const tl = gsap.timeline({
          defaults: {
            ease: MOTION_EASE.editorial,
            clearProps: "transform,opacity",
          },
        });

        tl.from("[data-hero-eyebrow]", {
          y: 12,
          opacity: 0,
          duration: MOTION_DURATION.fast,
        })
          .from(
            "[data-hero-line]",
            {
              y: 22,
              opacity: 0,
              duration: MOTION_DURATION.slow,
              stagger: MOTION_STAGGER.tight,
            },
            "-=0.12",
          )
          .from(
            "[data-hero-body]",
            {
              y: 14,
              opacity: 0,
              duration: MOTION_DURATION.normal,
            },
            "-=0.5",
          )
          .from(
            "[data-hero-cta]",
            {
              y: 12,
              opacity: 0,
              duration: MOTION_DURATION.normal,
            },
            "-=0.4",
          );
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
