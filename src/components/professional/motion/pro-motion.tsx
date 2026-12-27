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
import { ScrollTrigger, gsap, useGSAP } from "@/lib/motion/gsap";
import { SplitText } from "gsap/SplitText";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";

if (typeof window !== "undefined") {
  gsap.registerPlugin(SplitText);
}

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
      if (el && el.style.transform) el.style.removeProperty("transform");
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
      if (el.style.transform) el.style.removeProperty("transform");
    };
  }, [ref, enabled, maxOffset, motionDisabled, isFinePointer]);
}

const CLEARABLE_STYLE_PROPS = [
  "transform",
  "opacity",
  "clip-path",
  "filter",
  "min-width",
  "will-change",
] as const;

/**
 * Clears inline motion properties without initializing GSAP CSSPlugin on
 * elements that have no inline styles (e.g., during reduced-motion mount).
 */
export function clearProInlineStyles(
  elements: Iterable<HTMLElement>,
  props: readonly string[] = CLEARABLE_STYLE_PROPS,
): void {
  for (const el of elements) {
    if (el.style.length === 0) continue;
    for (const prop of props) {
      if (el.style.getPropertyValue(prop)) {
        el.style.removeProperty(prop);
      }
    }
  }
}

function clearAnimatedProps(root: HTMLElement) {
  const targets = root.querySelectorAll<HTMLElement>(ANIMATED_SELECTOR);
  clearProInlineStyles(targets);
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
    if (motionDisabled) return;
    return scheduleProScrollRefresh();
  }, [locale, motionDisabled]);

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
        let isCleanedUp = false;
        const activeSplits = new Set<SplitText>();
        const maskTriggers: ScrollTrigger[] = [];
        const pendingMaskEls = new Set<HTMLElement>();
        let maskFlushRaf = 0;
        const revertHandles = new Set<() => void>();
        const scrambleCleanups: Array<() => void> = [];

        // Batch-measure scramble element widths before any GSAP style writes occur
        const scrambleTargets: Array<{
          el: HTMLElement;
          finalText: string;
          lockedWidth: number;
        }> = [];
        const scrambleEls =
          root.querySelectorAll<HTMLElement>("[data-pro-scramble]");
        for (const el of scrambleEls) {
          if (
            el.hasAttribute("data-pro-mask") ||
            el.hasAttribute("data-pro-blur") ||
            el.dataset.proRevealed === "true"
          ) {
            continue;
          }
          const finalText = el.textContent ?? "";
          if (!finalText.trim()) continue;
          const rawWidth = Math.ceil(el.getBoundingClientRect().width);
          const maxParentWidth = el.parentElement?.clientWidth || rawWidth;
          scrambleTargets.push({
            el,
            finalText,
            lockedWidth: Math.min(rawWidth, maxParentWidth),
          });
        }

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
        const blurTriggers: ScrollTrigger[] = [];
        const blurTweens = new Set<gsap.core.Tween>();

        for (const el of blurEls) {
          if (el.dataset.proRevealed === "true") continue;
          const isHero = el.dataset.proBlur === "hero";

          const runBlurTween = () => {
            if (!el.isConnected || el.dataset.proRevealed === "true") return;
            const tween = gsap.fromTo(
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
                  blurTweens.delete(tween);
                  el.dataset.proRevealed = "true";
                },
              },
            );
            blurTweens.add(tween);
          };

          if (isHero) {
            runBlurTween();
            continue;
          }

          // Defer filter/willChange allocation until scrolled into viewport
          gsap.set(el, { y: 12, opacity: 0 });

          const st = ScrollTrigger.create({
            trigger: el,
            start: PRO_MOTION.scrollStart,
            once: true,
            onEnter: () => {
              // Skip blur animation if element is already scrolled past above viewport
              if (el.getBoundingClientRect().bottom <= 0) {
                gsap.set(el, {
                  clearProps: "transform,opacity,filter,willChange",
                });
                el.dataset.proRevealed = "true";
                return;
              }
              runBlurTween();
            },
          });
          blurTriggers.push(st);
        }

        // 1c. Restrained Text Scramble / Decrypt for monospace kickers & selected short editorial labels
        for (const { el, finalText, lockedWidth } of scrambleTargets) {
          if (el.dataset.proRevealed === "true") continue;

          const len = finalText.length;
          const isHero = el.dataset.proScramble === "hero";
          const progressState = { p: 0 };
          let lastTickStep = -1;
          let activeVisualSpan: HTMLSpanElement | null = null;
          let isRestored = false;

          const restoreFinal = () => {
            if (isRestored) return;
            isRestored = true;
            activeVisualSpan = null;
            if (!el.isConnected) return;
            if (el.style.minWidth) {
              el.style.minWidth = "";
            }
            if (el.textContent !== finalText) {
              el.textContent = finalText;
            }
            if (el.hasAttribute("aria-label")) {
              el.removeAttribute("aria-label");
            }
          };
          scrambleCleanups.push(restoreFinal);

          gsap.to(progressState, {
            p: 1,
            duration: 0.56,
            ease: "power2.out",
            onStart: () => {
              if (isCleanedUp || el.dataset.proRevealed === "true") return;
              isRestored = false;
              if (lockedWidth > 0) {
                el.style.minWidth = `${lockedWidth}px`;
              }
              el.setAttribute("aria-label", finalText);

              const span = document.createElement("span");
              span.setAttribute("aria-hidden", "true");
              el.textContent = "";
              el.appendChild(span);
              activeVisualSpan = span;
              lastTickStep = -1;
            },
            onUpdate: () => {
              if (!activeVisualSpan || isRestored) return;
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
              clearProps: "transform,opacity",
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
              clearProps: "transform",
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

        const scheduleSplitRevert = (instance: SplitText) => {
          // Stop ResizeObserver & font listeners immediately once reveal completes
          instance.kill();
          // Defer DOM unwrap until idle so scroll frames never incur mid-scroll DOM invalidation
          let cancelScheduled: () => void = () => {};
          const runRevert = () => {
            revertHandles.delete(cancelScheduled);
            if (!isCleanedUp) {
              instance.revert();
              activeSplits.delete(instance);
            }
          };

          if (typeof window.requestIdleCallback === "function") {
            const idleId = window.requestIdleCallback(runRevert, {
              timeout: 600,
            });
            cancelScheduled = () => window.cancelIdleCallback(idleId);
          } else {
            const timerId = window.setTimeout(runRevert, 120);
            cancelScheduled = () => window.clearTimeout(timerId);
          }
          revertHandles.add(cancelScheduled);
        };

        // 4. Lazy SplitText line reveal (`[data-pro-mask]`): batch viewport-entry checks
        // per frame, defer splitting until entry, and release observers immediately on completion.
        const maskedEls = root.querySelectorAll<HTMLElement>("[data-pro-mask]");
        const startMaskedReveal = (el: HTMLElement) => {
          if (isCleanedUp || !el.isConnected || el.dataset.proRevealed === "true") {
            return;
          }

          if (!el.textContent?.trim()) {
            el.style.removeProperty("opacity");
            el.dataset.proRevealed = "true";
            return;
          }

          const split = SplitText.create(el, {
            type: "lines",
            mask: "lines",
            aria: "auto",
            autoSplit: true,
            deepSlice: el.childElementCount > 0,
            linesClass: "pro-split-line",
            onSplit: (self) => {
              if (
                isCleanedUp ||
                !el.isConnected ||
                el.dataset.proRevealed === "true"
              ) {
                gsap.set(self.lines, {
                  yPercent: 0,
                  opacity: 1,
                  clearProps: "transform,opacity,willChange",
                });
                el.style.removeProperty("opacity");
                return;
              }

              if (self.lines.length === 0) {
                el.style.removeProperty("opacity");
                el.dataset.proRevealed = "true";
                scheduleSplitRevert(self);
                return;
              }

              const tween = gsap.fromTo(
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
                    scheduleSplitRevert(self);
                  },
                },
              );

              // Reveal wrapper only after lines hold their initial hidden offset
              el.style.removeProperty("opacity");
              return tween;
            },
          });

          if (split.isSplit && !isCleanedUp) {
            activeSplits.add(split);
          } else {
            split.revert();
          }
        };

        const flushPendingMasks = () => {
          maskFlushRaf = 0;
          if (isCleanedUp || pendingMaskEls.size === 0) return;

          const batch = Array.from(pendingMaskEls);
          pendingMaskEls.clear();

          // Phase 1 (read-only): classify all queued headings before any SplitText DOM writes
          const aboveViewport: HTMLElement[] = [];
          const visibleHeadings: HTMLElement[] = [];
          for (const el of batch) {
            if (!el.isConnected || el.dataset.proRevealed === "true") continue;
            if (el.getBoundingClientRect().bottom <= 0) {
              aboveViewport.push(el);
            } else {
              visibleHeadings.push(el);
            }
          }

          // Phase 2 (writes): skip off-screen headings, split only visible headings
          for (const el of aboveViewport) {
            el.style.removeProperty("opacity");
            el.dataset.proRevealed = "true";
          }
          for (const el of visibleHeadings) {
            startMaskedReveal(el);
          }
        };

        for (const el of maskedEls) {
          if (el.dataset.proRevealed === "true") continue;

          // Hide unsplit heading until ScrollTrigger entry without initializing GSAP CSSPlugin
          el.style.opacity = "0";

          const st = ScrollTrigger.create({
            trigger: el,
            start: PRO_MOTION.scrollStart,
            once: true,
            onEnter: () => {
              if (isCleanedUp || el.dataset.proRevealed === "true") return;
              pendingMaskEls.add(el);
              if (maskFlushRaf === 0) {
                maskFlushRaf = window.requestAnimationFrame(flushPendingMasks);
              }
            },
          });
          maskTriggers.push(st);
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
              clearProps: "transform,opacity",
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
          isCleanedUp = true;
          if (maskFlushRaf !== 0) {
            window.cancelAnimationFrame(maskFlushRaf);
            maskFlushRaf = 0;
          }
          pendingMaskEls.clear();
          for (const cancelRevert of revertHandles) {
            cancelRevert();
          }
          revertHandles.clear();
          for (const st of blurTriggers) {
            st.kill();
          }
          for (const tween of blurTweens) {
            tween.kill();
          }
          blurTweens.clear();
          for (const st of maskTriggers) {
            st.kill();
          }
          for (const s of activeSplits) {
            s.revert();
          }
          activeSplits.clear();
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
