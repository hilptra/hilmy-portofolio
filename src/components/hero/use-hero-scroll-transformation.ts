"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface OrbitOffset {
  x: number;
  y: number;
  scale: number;
}

const HERO_ORBIT_OFFSETS: Record<string, OrbitOffset> = {
  home: { x: 0, y: -215, scale: 0.78 },
  journey: { x: -38, y: -18, scale: 0.88 },
  expertise: { x: 38, y: -18, scale: 0.88 },
  about: { x: -46, y: 0, scale: 0.88 },
  work: { x: 46, y: 0, scale: 0.88 },
  activity: { x: -38, y: 24, scale: 0.88 },
  certification: { x: 38, y: 24, scale: 0.88 },
  contact: { x: 0, y: 38, scale: 0.88 },
};

function clearHeroStoryStyles(targets: Iterable<HTMLElement>) {
  for (const el of targets) {
    el.style.removeProperty("transform");
    el.style.removeProperty("opacity");
    el.style.removeProperty("pointer-events");
    el.style.removeProperty("will-change");
    if (el.hasAttribute("data-hero-story-copy")) {
      el.inert = false;
    }
    if (el.hasAttribute("data-hero-runway-motion")) {
      el.inert = true;
      el.style.opacity = "0";
      el.style.pointerEvents = "none";
    }
  }
}

/**
 * Drives the 5-scene Hero scroll transformation on desktop (`>= 1024px`) via a
 * single scrubbed GSAP timeline attached to the sticky CSS runway (`260svh`)
 * without GSAP `pin: true`. Tablet (`640–1023px`) runs lightweight depth only;
 * mobile (`<= 639px`), `Motion Off`, and `prefers-reduced-motion` stay in Scene 1.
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
        mmRef.current.kill();
        mmRef.current = null;
      }
      if (targetsRef.current.size > 0) {
        clearHeroStoryStyles(targetsRef.current);
        targetsRef.current.clear();
      }
      if (hadPriorState) {
        scheduleRefresh();
      }
      return;
    }

    if (mmRef.current) {
      mmRef.current.kill();
      mmRef.current = null;
    }

    const mm = gsap.matchMedia(section);
    mmRef.current = mm;

    mm.add(`(min-width: 1024px) and ${MOTION_ALLOWED_QUERY}`, () => {
      const copyEl = section.querySelector<HTMLElement>("[data-hero-story-copy]");
      const stageEl = section.querySelector<HTMLElement>("[data-hero-story-stage]");
      const routesEl = section.querySelector<HTMLElement>("[data-hero-routes]");
      const profileEl = section.querySelector<HTMLElement>(
        "[data-hero-story-profile]",
      );
      const runwayMotionEl = section.querySelector<HTMLElement>(
        "[data-hero-runway-motion]",
      );
      const orbitEls = Array.from(
        section.querySelectorAll<HTMLElement>("[data-hero-orbit-id]"),
      );

      const tracked = targetsRef.current;
      if (copyEl) tracked.add(copyEl);
      if (stageEl) tracked.add(stageEl);
      if (routesEl) tracked.add(routesEl);
      if (profileEl) tracked.add(profileEl);
      if (runwayMotionEl) {
        tracked.add(runwayMotionEl);
        runwayMotionEl.inert = true;
      }
      for (const el of orbitEls) tracked.add(el);

      const initialCopyInert = copyEl ? copyEl.inert : false;
      let copyInert = false;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const nextInert = self.progress > 0.24;
            if (nextInert !== copyInert) {
              copyInert = nextInert;
              if (copyEl) {
                copyEl.style.pointerEvents = nextInert ? "none" : "";
                copyEl.inert = nextInert ? true : initialCopyInert;
              }
              if (runwayMotionEl) {
                runwayMotionEl.style.pointerEvents = nextInert ? "auto" : "none";
                runwayMotionEl.inert = !nextInert;
              }
            }
          },
        },
      });

      // Scene 1 (0.00–0.10): Initial hero hold
      tl.to({}, { duration: 0.1 }, 0);

      // Scene 2 (0.10–0.35): Editorial copy fades out left/up; island stage centers
      if (copyEl) {
        tl.fromTo(
          copyEl,
          { opacity: 1, x: 0, y: 0 },
          {
            opacity: 0,
            x: -28,
            y: -36,
            duration: 0.25,
            ease: "power2.inOut",
            force3D: true,
          },
          0.1,
        );
      }

      if (runwayMotionEl) {
        tl.fromTo(
          runwayMotionEl,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.14,
            ease: "power1.out",
          },
          0.22,
        );
      }

      if (stageEl) {
        tl.fromTo(
          stageEl,
          { xPercent: 0, x: 0, y: 0 },
          {
            xPercent: -50,
            x: -16,
            y: -6,
            duration: 0.3,
            ease: "power2.inOut",
            force3D: true,
          },
          0.14,
        );
      }

      // Scene 3 (0.30–0.70): Old static routes fade; 8 islands form outer orbit
      if (routesEl) {
        tl.fromTo(
          routesEl,
          { opacity: 1 },
          {
            opacity: 0,
            duration: 0.22,
            ease: "power1.out",
          },
          0.3,
        );
      }

      for (const el of orbitEls) {
        const id = el.dataset.heroOrbitId;
        if (!id) continue;
        const offset = HERO_ORBIT_OFFSETS[id];
        if (!offset) continue;

        tl.fromTo(
          el,
          { x: 0, y: 0, scale: 1 },
          {
            x: offset.x,
            y: offset.y,
            scale: offset.scale,
            duration: 0.4,
            ease: "power2.inOut",
            force3D: true,
          },
          0.3,
        );
      }

      // Scene 4 (0.48–0.85): Central Hilmy portrait reveal
      if (profileEl) {
        tl.fromTo(
          profileEl,
          { opacity: 0, scale: 0.72, y: 20 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.37,
            ease: "power2.out",
            force3D: true,
          },
          0.48,
        );
      }

      // Scene 5 (0.85–1.00): Transformation complete holding state
      tl.to({}, { duration: 0.15 }, 0.85);

      return () => {
        if (copyEl) {
          copyEl.inert = initialCopyInert;
          copyEl.style.removeProperty("pointer-events");
        }
        if (runwayMotionEl) {
          runwayMotionEl.inert = true;
          runwayMotionEl.style.opacity = "0";
          runwayMotionEl.style.pointerEvents = "none";
        }
      };
    });

    mm.add(
      `(min-width: 640px) and (max-width: 1023px) and ${MOTION_ALLOWED_QUERY}`,
      () => {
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
      },
    );

    if (hadPriorState) {
      scheduleRefresh();
    }
  }, [motionDisabled, sectionRef]);
}
