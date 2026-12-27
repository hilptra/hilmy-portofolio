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
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
} from "@/lib/motion/motion-config";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const HERO_ENTRANCE_SELECTOR =
  "[data-hero-eyebrow], [data-hero-line], [data-hero-body], [data-hero-cta]";

interface HeroEntranceProps {
  children: ReactNode;
  className?: string;
}

/**
 * Runs a single scoped GSAP entrance sequence on the Hero editorial column.
 * Content remains visible by default in SSR HTML and when reduced motion is
 * active; avoids synchronous `revert()` style thrashing when Motion Off toggles.
 */
export function HeroEntrance({ children, className }: HeroEntranceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const motionDisabled = useRpgMotionDisabled();
  const mmRef = useRef<gsap.MatchMedia | null>(null);
  const targetsRef = useRef<HTMLElement[]>([]);

  useIsomorphicLayoutEffect(() => {
    return () => {
      mmRef.current?.revert();
      mmRef.current = null;
      targetsRef.current = [];
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    if (motionDisabled) {
      if (mmRef.current) {
        mmRef.current.kill();
        mmRef.current = null;
      }

      const targets = targetsRef.current;
      for (let i = 0; i < targets.length; i += 1) {
        const el = targets[i];
        if (el.style.opacity) el.style.removeProperty("opacity");
        if (el.style.transform) el.style.removeProperty("transform");
        if (el.style.willChange) el.style.removeProperty("will-change");
      }
      targetsRef.current = [];
      return;
    }

    if (mmRef.current) {
      mmRef.current.kill();
      mmRef.current = null;
    }

    const mm = gsap.matchMedia(root);
    mmRef.current = mm;

    mm.add(MOTION_ALLOWED_QUERY, () => {
      targetsRef.current = Array.from(
        root.querySelectorAll<HTMLElement>(HERO_ENTRANCE_SELECTOR),
      );

      const tl = gsap.timeline({
        defaults: {
          ease: MOTION_EASE.editorial,
          clearProps: "transform,opacity",
        },
      });

      tl.fromTo(
        "[data-hero-eyebrow]",
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: MOTION_DURATION.fast,
        },
      )
        .fromTo(
          "[data-hero-line]",
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: MOTION_DURATION.slow,
            stagger: MOTION_STAGGER.tight,
          },
          "-=0.12",
        )
        .fromTo(
          "[data-hero-body]",
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: MOTION_DURATION.normal,
          },
          "-=0.5",
        )
        .fromTo(
          "[data-hero-cta]",
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: MOTION_DURATION.normal,
          },
          "-=0.4",
        );
    });
  }, [motionDisabled]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
