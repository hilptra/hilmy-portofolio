"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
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

/**
 * Scoped ScrollTrigger reveal wrapper for Server Component sections.
 * - `[data-reveal]` elements fade & slide in once as they enter the viewport.
 * - `[data-reveal-group]` elements stagger their `[data-reveal-item]` children
 *   under a single ScrollTrigger to keep trigger count low.
 * Content remains visible in SSR HTML and when reduced motion is preferred.
 */
export function ScrollReveal({ children, className }: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION_ALLOWED_QUERY, () => {
        const singles = root.querySelectorAll<HTMLElement>("[data-reveal]");
        for (const element of singles) {
          gsap.from(element, {
            y: MOTION_SCROLL.distance,
            opacity: 0,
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

          gsap.from(items, {
            y: MOTION_SCROLL.distance,
            opacity: 0,
            duration: MOTION_DURATION.normal,
            stagger: MOTION_STAGGER.tight,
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
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
