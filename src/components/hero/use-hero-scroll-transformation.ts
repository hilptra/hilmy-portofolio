"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Lightweight scroll-out depth scrub for the two-column Hero on tablet/desktop
 * (`>= 640px`). Mobile (`<= 639px`), `Motion Off`, and `prefers-reduced-motion`
 * remain completely static.
 */
export function useHeroScrollTransformation(
  sectionRef: RefObject<HTMLElement | null>,
) {
  const motionDisabled = useRpgMotionDisabled();
  const mmRef = useRef<gsap.MatchMedia | null>(null);
  const targetsRef = useRef<Set<HTMLElement>>(new Set());
  const prevMotionDisabledRef = useRef<boolean | null>(null);
  const refreshRafRef = useRef<number>(0);

  useIsomorphicLayoutEffect(() => {
    const targets = targetsRef;
    return () => {
      if (refreshRafRef.current !== 0) {
        window.cancelAnimationFrame(refreshRafRef.current);
        refreshRafRef.current = 0;
      }
      mmRef.current?.revert();
      mmRef.current = null;
      targets.current.clear();
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const scheduleRefresh = () => {
      if (typeof window === "undefined" || refreshRafRef.current !== 0) return;
      refreshRafRef.current = window.requestAnimationFrame(() => {
        refreshRafRef.current = 0;
        ScrollTrigger.refresh();
      });
    };

    const hadPriorState =
      prevMotionDisabledRef.current !== null &&
      prevMotionDisabledRef.current !== motionDisabled;
    prevMotionDisabledRef.current = motionDisabled;

    if (motionDisabled) {
      if (mmRef.current) {
        mmRef.current.revert();
        mmRef.current = null;
      }
      if (targetsRef.current.size > 0) {
        gsap.set([...targetsRef.current], { clearProps: "all" });
        targetsRef.current.clear();
      }
      if (hadPriorState) {
        scheduleRefresh();
      }
      return;
    }

    if (mmRef.current) {
      mmRef.current.revert();
      mmRef.current = null;
    }
    targetsRef.current.clear();

    const mm = gsap.matchMedia();
    mmRef.current = mm;

    mm.add(`(min-width: 640px) and ${MOTION_ALLOWED_QUERY}`, () => {
      const copyEl = section.querySelector<HTMLElement>(
        "[data-hero-story-copy]",
      );
      const stageEl = section.querySelector<HTMLElement>(
        "[data-hero-story-stage]",
      );

      const tracked = targetsRef.current;
      if (copyEl) tracked.add(copyEl);
      if (stageEl) tracked.add(stageEl);

      if (copyEl) {
        gsap.fromTo(
          copyEl,
          { y: 0, opacity: 1 },
          {
            y: -14,
            opacity: 0.82,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      if (stageEl) {
        gsap.fromTo(
          stageEl,
          { y: 0 },
          {
            y: -16,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          },
        );
      }
    });

    if (hadPriorState) {
      scheduleRefresh();
    }
  }, [motionDisabled, sectionRef]);
}
