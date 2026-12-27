"use client";

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import type { ProfessionalSectionId } from "@/data/professional/navigation";
import { useLocale } from "@/lib/i18n/locale-store";
import { ScrollTrigger, SplitText, gsap, useGSAP } from "@/lib/motion/gsap";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";

let activeProSection: ProfessionalSectionId = "home";
const sectionListeners = new Set<() => void>();

function subscribeActiveSection(listener: () => void) {
  sectionListeners.add(listener);
  return () => {
    sectionListeners.delete(listener);
  };
}

function getActiveSectionSnapshot(): ProfessionalSectionId {
  return activeProSection;
}

function getActiveSectionServerSnapshot(): ProfessionalSectionId {
  return "home";
}

/**
 * Single authoritative active-section store shared between ProNavbar and
 * ProChapterRail so desktop/mobile navigation states never diverge.
 */
export function setActiveProSection(next: ProfessionalSectionId): void {
  if (activeProSection === next) return;
  activeProSection = next;
  sectionListeners.forEach((listener) => listener());
}

export function useActiveProSection(): ProfessionalSectionId {
  return useSyncExternalStore(
    subscribeActiveSection,
    getActiveSectionSnapshot,
    getActiveSectionServerSnapshot,
  );
}

let activeProProjectIndex = 0;
const projectIndexListeners = new Set<() => void>();

export function setActiveProProjectIndex(next: number): void {
  if (activeProProjectIndex === next) return;
  activeProProjectIndex = next;
  projectIndexListeners.forEach((listener) => listener());
}

export function useActiveProProjectIndex(): number {
  return useSyncExternalStore(
    (listener) => {
      projectIndexListeners.add(listener);
      return () => {
        projectIndexListeners.delete(listener);
      };
    },
    () => activeProProjectIndex,
    () => 0,
  );
}

let highlightedProjectSlug: string | null = null;
const projectHighlightListeners = new Set<() => void>();
let projectJumpHandler:
  | ((slug: string, motionDisabled: boolean) => boolean)
  | null = null;

export function setHighlightedProProject(slug: string | null): void {
  if (highlightedProjectSlug === slug) return;
  highlightedProjectSlug = slug;
  projectHighlightListeners.forEach((listener) => listener());
}

export function useHighlightedProProject(): string | null {
  return useSyncExternalStore(
    (listener) => {
      projectHighlightListeners.add(listener);
      return () => {
        projectHighlightListeners.delete(listener);
      };
    },
    () => highlightedProjectSlug,
    () => null,
  );
}

export function registerProProjectJumpHandler(
  handler: ((slug: string, motionDisabled: boolean) => boolean) | null,
): () => void {
  projectJumpHandler = handler;
  return () => {
    if (projectJumpHandler === handler) {
      projectJumpHandler = null;
    }
  };
}

export function jumpToProProject(
  slug: string,
  motionDisabled: boolean,
): boolean {
  setHighlightedProProject(slug);
  if (projectJumpHandler?.(slug, motionDisabled)) {
    return true;
  }
  const el = document.getElementById(`project-${slug}`);
  if (el) {
    el.scrollIntoView({
      behavior: motionDisabled ? "auto" : "smooth",
      block: "center",
    });
    return true;
  }
  return scrollToProTarget("#projects", motionDisabled);
}

/**
 * Isolated motion constants for Professional Mode (Cinematic Digital Editorial).
 * Kept local so shared `gsap.defaults` in `src/lib/motion/gsap.ts` remain untouched.
 */
export const PRO_MOTION = {
  duration: {
    fast: 0.32,
    reveal: 0.72,
    line: 0.85,
  },
  ease: {
    editorial: "power3.out",
    expo: "power4.out",
    none: "none",
  },
  stagger: {
    tight: 0.06,
    normal: 0.09,
  },
  scrollStart: "top 86%",
} as const;

const DESKTOP_MIN_QUERY = "(min-width: 1024px)";
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

function createMediaQueryStore(
  query: string,
  mapMatches: (matches: boolean) => boolean = (matches) => matches,
) {
  let mq: MediaQueryList | null = null;
  const listeners = new Set<() => void>();

  const getMq = () => {
    if (typeof window === "undefined") return null;
    if (!mq) {
      mq = window.matchMedia(query);
    }
    return mq;
  };

  const notify = () => {
    listeners.forEach((listener) => listener());
  };

  return {
    subscribe: (listener: () => void) => {
      const mediaQuery = getMq();
      if (!mediaQuery) return () => {};
      if (listeners.size === 0) {
        mediaQuery.addEventListener("change", notify);
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          mediaQuery.removeEventListener("change", notify);
        }
      };
    },
    getSnapshot: () => {
      const mediaQuery = getMq();
      return mediaQuery ? mapMatches(mediaQuery.matches) : false;
    },
    getServerSnapshot: () => false,
  };
}

const finePointerStore = createMediaQueryStore(FINE_POINTER_QUERY);
const reducedMotionStore = createMediaQueryStore(
  MOTION_ALLOWED_QUERY,
  (matches) => !matches,
);

/**
 * Reactive hook tracking `(hover: hover) and (pointer: fine)` via a single
 * shared `MediaQueryList` listener across all Professional Mode consumers.
 */
export function useFinePointer(): boolean {
  return useSyncExternalStore(
    finePointerStore.subscribe,
    finePointerStore.getSnapshot,
    finePointerStore.getServerSnapshot,
  );
}

/**
 * Reactive hook unifying global Motion Off state and OS `prefers-reduced-motion`.
 * Backed by a single shared `MediaQueryList` subscription so all consumers stay
 * in sync without extra mount effects or duplicate listeners.
 */
export function useProMotionDisabled(): boolean {
  const globalPaused = useGlobalMotionPaused();
  const reducedMotion = useSyncExternalStore(
    reducedMotionStore.subscribe,
    reducedMotionStore.getSnapshot,
    reducedMotionStore.getServerSnapshot,
  );

  return globalPaused || reducedMotion;
}

/**
 * Imperative check for pointer/interactive effects in Professional Mode so
 * handlers skip motion cleanly when Motion Off or reduced motion is active.
 */
export function prefersProMotionAllowed(motionDisabled: boolean): boolean {
  if (motionDisabled || typeof window === "undefined") return false;
  return !reducedMotionStore.getSnapshot();
}

let pendingRefreshRaf = 0;

/**
 * Coalesces multiple layout-change ScrollTrigger refreshes within the same frame
 * and avoids redundant refreshes across sibling sections.
 */
export function scheduleProScrollRefresh(): () => void {
  if (typeof window === "undefined") return () => {};
  if (pendingRefreshRaf !== 0) {
    window.cancelAnimationFrame(pendingRefreshRaf);
  }
  pendingRefreshRaf = window.requestAnimationFrame(() => {
    pendingRefreshRaf = 0;
    ScrollTrigger.refresh();
  });
  return () => {
    if (pendingRefreshRaf !== 0) {
      window.cancelAnimationFrame(pendingRefreshRaf);
      pendingRefreshRaf = 0;
    }
  };
}

/**
 * Programmatic anchor scrolling for `.pro-shell` (where CSS `scroll-behavior`
 * stays `auto` to prevent clashes with pinned/scrubbed ScrollTriggers).
 * Computes target scroll offset from the live navbar height and section geometry
 * so short sections balance cleanly in the visible viewport and taller sections
 * land with their kicker/heading comfortably below the sticky navbar.
 */
export function scrollToProTarget(
  href: string,
  motionDisabled: boolean,
): boolean {
  if (typeof window === "undefined" || !href.startsWith("#")) return false;
  const targetId = href.slice(1);
  if (!targetId) return false;

  const targetEl = document.getElementById(targetId);
  if (!targetEl) return false;

  const maxScrollY = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  );

  let targetScrollY = 0;

  if (targetId !== "home") {
    const headerEl =
      document.querySelector<HTMLElement>(".pro-shell header") ??
      document.querySelector<HTMLElement>("header");
    const headerHeight = headerEl?.getBoundingClientRect().height ?? 72;
    const rect = targetEl.getBoundingClientRect();
    const sectionDocTop = rect.top + window.scrollY;
    const visibleHeight = Math.max(1, window.innerHeight - headerHeight);
    const contentEl =
      targetEl.querySelector<HTMLElement>(".pro-container") ?? targetEl;
    const padTop = Number.parseFloat(
      window.getComputedStyle(contentEl).paddingTop,
    );
    const safePadTop = Number.isFinite(padTop) ? padTop : 0;

    if (rect.height <= visibleHeight * 0.92) {
      // Short/medium section: center gently within the visible viewport below the navbar
      const centeredTopGap = Math.max(
        0,
        Math.round((visibleHeight - rect.height) * 0.42),
      );
      targetScrollY = sectionDocTop - headerHeight - centeredTopGap;
    } else {
      // Tall section: align kicker/heading neatly below the sticky navbar
      const headingGap = window.innerWidth >= 768 ? 36 : 24;
      const trimPadTop = Math.max(0, safePadTop - headingGap);
      targetScrollY = sectionDocTop + trimPadTop - headerHeight;
    }
  }

  const clampedTop = Math.min(maxScrollY, Math.max(0, Math.round(targetScrollY)));

  window.scrollTo({
    top: clampedTop,
    behavior: motionDisabled ? "auto" : "smooth",
  });
  window.history.replaceState(null, "", `#${targetId}`);

  if (!targetEl.hasAttribute("tabindex")) {
    targetEl.setAttribute("tabindex", "-1");
    targetEl.addEventListener(
      "blur",
      () => {
        targetEl.removeAttribute("tabindex");
      },
      { once: true },
    );
  }
  targetEl.focus({ preventScroll: true });

  return true;
}

const ANIMATED_SELECTOR =
  "[data-pro-reveal], [data-pro-blur], [data-pro-scramble], [data-pro-stagger-item], [data-pro-line], [data-pro-mask], [data-pro-image-reveal], [data-project-visual], [data-pro-row]";

const SCRAMBLE_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const SCRAMBLE_DIGITS = "0123456789";

export interface ProMagneticOptions {
  /** Maximum horizontal/vertical translation in px (capped at 6px). */
  maxOffset?: number;
  enabled?: boolean;
}

/**
 * Subtle mouse-only magnetic pointer attraction using `gsap.quickTo`.
 * Strictly gated behind `(hover: hover) and (pointer: fine)` and disabled
 * when Motion Off or `prefers-reduced-motion` is active.
 */
export function useProMagnetic<T extends HTMLElement>(
  ref: RefObject<T | null>,
  options?: ProMagneticOptions,
): void {
  const motionDisabled = useProMotionDisabled();
  const isFinePointer = useFinePointer();
  const enabled = options?.enabled ?? true;
  const maxOffset = Math.min(6, Math.max(1, options?.maxOffset ?? 6));

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || motionDisabled || !isFinePointer) {
      if (el) gsap.set(el, { clearProps: "transform" });
      return;
    }

    const quickX = gsap.quickTo(el, "x", {
      duration: 0.35,
      ease: "power3.out",
    });
    const quickY = gsap.quickTo(el, "y", {
      duration: 0.35,
      ease: "power3.out",
    });

    const resetPosition = () => {
      quickX(0);
      quickY(0);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      const clampedX = Math.max(-maxOffset, Math.min(maxOffset, nx * maxOffset));
      const clampedY = Math.max(-maxOffset, Math.min(maxOffset, ny * maxOffset));

      quickX(clampedX);
      quickY(clampedY);
    };

    const onPointerLeave = () => {
      resetPosition();
    };

    el.addEventListener("pointermove", onPointerMove, { passive: true });
    el.addEventListener("pointerleave", onPointerLeave);
    el.addEventListener("pointercancel", onPointerLeave);

    return () => {
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
      el.removeEventListener("pointercancel", onPointerLeave);
      gsap.set(el, { clearProps: "transform" });
    };
  }, [ref, enabled, maxOffset, motionDisabled, isFinePointer]);
}

function clearAnimatedProps(root: HTMLElement) {
  const targets = root.querySelectorAll<HTMLElement>(ANIMATED_SELECTOR);
  if (targets.length > 0) {
    gsap.set(targets, {
      clearProps: "transform,opacity,clipPath,scaleX,filter,minWidth,willChange",
    });
  }
}

interface ProMotionScopeProps {
  children: ReactNode;
  className?: string;
}

/**
 * Isolated GSAP + ScrollTrigger reveal container for Professional Mode sections.
 * - Never hides content when `useGlobalMotionPaused()` or `prefers-reduced-motion` is active.
 * - Animates only GPU-friendly transform / opacity / clip-path once per element.
 * - Cleans up via `useGSAP` + `gsap.matchMedia()` automatically on unmount or state change.
 */
export function ProMotionScope({ children, className }: ProMotionScopeProps) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const motionDisabled = useProMotionDisabled();
  const locale = useLocale();

  useEffect(() => {
    return scheduleProScrollRefresh();
  }, [locale]);

  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root) return;

      if (motionDisabled) {
        clearAnimatedProps(root);
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(MOTION_ALLOWED_QUERY, () => {
        const splits: SplitText[] = [];
        const scrambleCleanups: Array<() => void> = [];

        // 1. Single editorial block reveals
        const reveals = root.querySelectorAll<HTMLElement>("[data-pro-reveal]");
        for (const el of reveals) {
          if (el.dataset.proRevealed === "true") continue;
          const variant = el.dataset.proReveal;
          const isHero = variant === "hero";
          const yOffset = isHero ? 28 : 20;

          gsap.fromTo(
            el,
            { y: yOffset, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: PRO_MOTION.duration.reveal,
              ease: PRO_MOTION.ease.editorial,
              force3D: true,
              clearProps: "transform,opacity,willChange",
              onStart: () => {
                el.style.willChange = "transform, opacity";
              },
              onComplete: () => {
                el.dataset.proRevealed = "true";
              },
              ...(isHero
                ? {}
                : {
                    scrollTrigger: {
                      trigger: el,
                      start: PRO_MOTION.scrollStart,
                      once: true,
                    },
                  }),
            },
          );
        }

        // 1b. Subtle Blur-to-Focus typography reveals for introductions, metadata & supporting copy
        const blurEls = root.querySelectorAll<HTMLElement>("[data-pro-blur]");
        for (const el of blurEls) {
          if (el.dataset.proRevealed === "true") continue;
          const isHero = el.dataset.proBlur === "hero";

          gsap.fromTo(
            el,
            { y: 12, opacity: 0, filter: "blur(5px)" },
            {
              y: 0,
              opacity: 1,
              filter: "blur(0px)",
              duration: PRO_MOTION.duration.reveal,
              ease: PRO_MOTION.ease.editorial,
              force3D: true,
              clearProps: "transform,opacity,filter,willChange",
              onStart: () => {
                el.style.willChange = "transform, opacity, filter";
              },
              onComplete: () => {
                el.dataset.proRevealed = "true";
              },
              ...(isHero
                ? {}
                : {
                    scrollTrigger: {
                      trigger: el,
                      start: PRO_MOTION.scrollStart,
                      once: true,
                    },
                  }),
            },
          );
        }

        // 1c. Restrained Text Scramble / Decrypt for monospace kickers & selected short editorial labels
        const scrambleEls =
          root.querySelectorAll<HTMLElement>("[data-pro-scramble]");
        for (const el of scrambleEls) {
          if (el.hasAttribute("data-pro-mask") || el.hasAttribute("data-pro-blur")) {
            continue;
          }
          if (el.dataset.proRevealed === "true") continue;

          const finalText = el.textContent ?? "";
          if (!finalText.trim()) continue;

          const len = finalText.length;
          const isHero = el.dataset.proScramble === "hero";
          const progressState = { p: 0 };
          let lastTickStep = -1;
          let activeVisualSpan: HTMLSpanElement | null = null;

          const restoreFinal = () => {
            activeVisualSpan = null;
            if (!el.isConnected) return;
            el.style.minWidth = "";
            el.style.willChange = "";
            if (el.textContent !== finalText) {
              el.textContent = finalText;
            }
            el.removeAttribute("aria-label");
          };
          scrambleCleanups.push(restoreFinal);

          gsap.to(progressState, {
            p: 1,
            duration: 0.56,
            ease: "power2.out",
            onStart: () => {
              const rawWidth = Math.ceil(el.getBoundingClientRect().width);
              const maxParentWidth = el.parentElement?.clientWidth || rawWidth;
              const lockedWidth = Math.min(rawWidth, maxParentWidth);
              if (lockedWidth > 0) {
                el.style.minWidth = `${lockedWidth}px`;
              }
              el.style.willChange = "opacity";
              el.setAttribute("aria-label", finalText);

              const span = document.createElement("span");
              span.setAttribute("aria-hidden", "true");
              span.textContent = finalText;
              el.textContent = "";
              el.appendChild(span);
              activeVisualSpan = span;
              lastTickStep = -1;
            },
            onUpdate: () => {
              if (!activeVisualSpan) return;
              const p = progressState.p;
              // Step character cycling gently (~44ms cadence) to avoid high-frequency strobing
              const step = Math.floor(p * 13);
              if (step === lastTickStep) return;
              lastTickStep = step;

              const resolvedCount = Math.floor(Math.pow(p, 0.85) * len);
              let out = "";
              for (let i = 0; i < len; i++) {
                const ch = finalText[i];
                if (i < resolvedCount || !/[A-Za-z0-9]/.test(ch)) {
                  out += ch;
                } else {
                  const seed = (i * 19 + step * 7) >>> 0;
                  if (/\d/.test(ch)) {
                    out += SCRAMBLE_DIGITS[seed % SCRAMBLE_DIGITS.length];
                  } else {
                    out += SCRAMBLE_LETTERS[seed % SCRAMBLE_LETTERS.length];
                  }
                }
              }
              activeVisualSpan.textContent = out;
            },
            onComplete: () => {
              el.dataset.proRevealed = "true";
              restoreFinal();
            },
            ...(isHero
              ? {}
              : {
                  scrollTrigger: {
                    trigger: el,
                    start: PRO_MOTION.scrollStart,
                    once: true,
                  },
                }),
          });
        }

        // 2. Staggered editorial groups
        const groups = root.querySelectorAll<HTMLElement>("[data-pro-stagger]");
        for (const group of groups) {
          if (group.dataset.proRevealed === "true") continue;
          const items = Array.from(
            group.querySelectorAll<HTMLElement>("[data-pro-stagger-item]"),
          ).filter((item) => item.dataset.proRevealed !== "true");

          if (items.length === 0) continue;

          gsap.fromTo(
            items,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: PRO_MOTION.duration.reveal,
              stagger: PRO_MOTION.stagger.normal,
              ease: PRO_MOTION.ease.editorial,
              force3D: true,
              clearProps: "transform,opacity,willChange",
              onComplete: () => {
                group.dataset.proRevealed = "true";
                for (const item of items) {
                  item.dataset.proRevealed = "true";
                }
              },
              scrollTrigger: {
                trigger: group,
                start: PRO_MOTION.scrollStart,
                once: true,
              },
            },
          );
        }

        // 3. Hairline structural rules sweep
        const lines = root.querySelectorAll<HTMLElement>("[data-pro-line]");
        for (const line of lines) {
          if (line.dataset.proRevealed === "true") continue;

          gsap.fromTo(
            line,
            { scaleX: 0, transformOrigin: "0% 50%" },
            {
              scaleX: 1,
              duration: PRO_MOTION.duration.line,
              ease: PRO_MOTION.ease.expo,
              force3D: true,
              clearProps: "transform,willChange",
              onComplete: () => {
                line.dataset.proRevealed = "true";
              },
              scrollTrigger: {
                trigger: line,
                start: PRO_MOTION.scrollStart,
                once: true,
              },
            },
          );
        }

        // 4. Dynamic SplitText line reveal (`[data-pro-mask]`)
        const maskedEls = root.querySelectorAll<HTMLElement>("[data-pro-mask]");
        for (const el of maskedEls) {
          if (el.dataset.proRevealed === "true") continue;

          // Split lines dynamically with responsive autoSplit & semantic aria preservation
          const split = SplitText.create(el, {
            type: "lines",
            mask: "lines",
            aria: "auto",
            autoSplit: true,
            deepSlice: true,
            linesClass: "pro-split-line",
            onSplit: (self) => {
              if (el.dataset.proRevealed === "true") {
                gsap.set(self.lines, {
                  yPercent: 0,
                  opacity: 1,
                  clearProps: "transform,opacity,willChange",
                });
                return;
              }

              return gsap.fromTo(
                self.lines,
                {
                  yPercent: 108,
                  opacity: 0,
                },
                {
                  yPercent: 0,
                  opacity: 1,
                  duration: PRO_MOTION.duration.line,
                  stagger: self.lines.length > 1 ? 0.075 : 0,
                  ease: PRO_MOTION.ease.expo,
                  force3D: true,
                  clearProps: "transform,opacity,willChange",
                  onStart: () => {
                    for (const line of self.lines) {
                      (line as HTMLElement).style.willChange =
                        "transform, opacity";
                    }
                  },
                  onComplete: () => {
                    el.dataset.proRevealed = "true";
                    for (const line of self.lines) {
                      (line as HTMLElement).dataset.proRevealed = "true";
                    }
                  },
                  scrollTrigger: {
                    trigger: el,
                    start: PRO_MOTION.scrollStart,
                    once: true,
                  },
                },
              );
            },
          });
          splits.push(split);
        }

        // 6. Masked editorial media reveal (`[data-pro-image-reveal]`) for natural-flow image frames
        const imageReveals = root.querySelectorAll<HTMLElement>(
          "[data-pro-image-reveal]",
        );
        for (const frame of imageReveals) {
          if (frame.dataset.proRevealed === "true") continue;

          const visual = frame.querySelector<HTMLElement>("[data-project-visual]");
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: frame,
              start: PRO_MOTION.scrollStart,
              once: true,
            },
            onComplete: () => {
              frame.dataset.proRevealed = "true";
              if (visual) visual.dataset.proRevealed = "true";
            },
          });

          tl.fromTo(
            frame,
            {
              clipPath: "inset(0% 0% 100% 0%)",
              opacity: 0,
            },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              duration: PRO_MOTION.duration.line,
              ease: PRO_MOTION.ease.expo,
              force3D: true,
              clearProps: "transform,opacity,clipPath,willChange",
            },
            0,
          );

          if (visual) {
            tl.fromTo(
              visual,
              { scale: 1.04 },
              {
                scale: 1,
                duration: PRO_MOTION.duration.line,
                ease: PRO_MOTION.ease.editorial,
                force3D: true,
                clearProps: "transform,willChange",
              },
              0,
            );
          }
        }

        // 7. Horizontal-cadence editorial ledger rows (`[data-pro-row-group]`)
        const rowGroups = root.querySelectorAll<HTMLElement>(
          "[data-pro-row-group]",
        );
        const isDesktopViewport = window.matchMedia(DESKTOP_MIN_QUERY).matches;

        for (const group of rowGroups) {
          if (group.dataset.proRevealed === "true") continue;

          const rows = Array.from(
            group.querySelectorAll<HTMLElement>("[data-pro-row]"),
          ).filter((row) => row.dataset.proRevealed !== "true");
          if (rows.length === 0) continue;

          gsap.fromTo(
            rows,
            {
              x: isDesktopViewport ? -16 : 0,
              y: isDesktopViewport ? 0 : 14,
              opacity: 0,
            },
            {
              x: 0,
              y: 0,
              opacity: 1,
              duration: PRO_MOTION.duration.reveal,
              stagger: 0.08,
              ease: PRO_MOTION.ease.expo,
              force3D: true,
              clearProps: "transform,opacity,willChange",
              onComplete: () => {
                group.dataset.proRevealed = "true";
                for (const row of rows) {
                  row.dataset.proRevealed = "true";
                }
              },
              scrollTrigger: {
                trigger: group,
                start: PRO_MOTION.scrollStart,
                once: true,
              },
            },
          );
        }

        return () => {
          for (const s of splits) {
            s.revert();
          }
          for (const cleanupScramble of scrambleCleanups) {
            cleanupScramble();
          }
        };
      });

      return () => {
        mm.revert();
        clearAnimatedProps(root);
      };
    },
    { scope: scopeRef, dependencies: [motionDisabled, locale], revertOnUpdate: true },
  );

  return (
    <div ref={scopeRef} className={className}>
      {children}
    </div>
  );
}
