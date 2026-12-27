"use client";

import Image from "next/image";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import {
  PRO_MOTION,
  ProMotionScope,
  registerProProjectJumpHandler,
  scheduleProScrollRefresh,
  setActiveProProjectIndex,
  setHighlightedProProject,
  useHighlightedProProject,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";
import type { ProjectEntry } from "@/data/projects";
import { getProfessionalProjects } from "@/data/professional/shared";
import { getProfessionalUi } from "@/data/professional/ui";
import { useLocale } from "@/lib/i18n/locale-store";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/motion/gsap";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";

const PIN_STEP_JUMP_PROGRESS = [0.1, 0.38, 0.63, 0.88] as const;

function stepFromProgress(progress: number, count: number): number {
  if (count <= 1) return 0;
  if (progress < 0.25) return 0;
  if (progress < 0.5) return Math.min(1, count - 1);
  if (progress < 0.75) return Math.min(2, count - 1);
  return Math.min(3, count - 1);
}

function applySlideStep(
  prev: { index: number; dir: 1 | -1 },
  nextStep: number,
): { index: number; dir: 1 | -1 } {
  return prev.index === nextStep
    ? prev
    : { index: nextStep, dir: nextStep >= prev.index ? 1 : -1 };
}

function ProjectMediaFrame({
  project,
  featuredLabel,
  motionPaused,
  sizes,
  fitViewport = false,
  eager = false,
}: {
  project: ProjectEntry;
  featuredLabel: string;
  motionPaused: boolean;
  sizes: string;
  fitViewport?: boolean;
  eager?: boolean;
}) {
  if (!project.previewImage) return null;

  return (
    <div
      className={`group relative w-full border border-[var(--pro-hairline-strong)] bg-[var(--pro-surface-1)] ${
        motionPaused
          ? "transition-none"
          : "transition-colors duration-200 hover:border-[var(--pro-lime)]/55"
      }`}
    >
      {/* Non-overlapping editorial frame bar above screenshot so 100% of image remains unobstructed */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--pro-hairline)] bg-[var(--pro-near-black)] px-3.5 py-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--pro-ivory-subtle)] tabular-nums truncate">
          {project.index} · {project.title}
        </span>

        {project.featured ? (
          <span className="shrink-0 bg-[var(--pro-lime)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--pro-near-black)]">
            {featuredLabel}
          </span>
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center gap-1"
          >
            <span className="size-1.5 bg-[var(--pro-lime)]" />
            <span className="size-1.5 bg-[var(--pro-signal)]" />
          </span>
        )}
      </div>

      {/* Natural ~2:1 aspect + object-contain guarantees full uncropped website screenshot */}
      <div
        className={`relative w-full overflow-hidden bg-[var(--pro-surface-1)] ${
          fitViewport
            ? "h-[clamp(165px,calc(100svh-var(--pro-nav-height)-19.5rem),420px)]"
            : "aspect-[2/1]"
        }`}
      >
        <div data-project-visual className="relative h-full w-full">
          <Image
            src={project.previewImage}
            alt={`${project.title} — ${project.subtitle}`}
            fill
            sizes={sizes}
            loading={eager ? "eager" : undefined}
            className="object-contain object-center"
          />
        </div>
      </div>

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[var(--pro-lime)] ${
          motionPaused
            ? "transition-none"
            : "transition-[width,height] duration-200 group-hover:h-4 group-hover:w-4"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2 border-[var(--pro-signal)] ${
          motionPaused
            ? "transition-none"
            : "transition-[width,height] duration-200 group-hover:h-4 group-hover:w-4"
        }`}
      />
    </div>
  );
}

function EditorialSpecBoard({
  project,
  featuresLabel,
  focusLabel,
  compact = false,
  motionPaused = false,
}: {
  project: ProjectEntry;
  featuresLabel: string;
  focusLabel: string;
  compact?: boolean;
  motionPaused?: boolean;
}) {
  return (
    <div
      className={`group relative flex flex-col justify-between border border-[var(--pro-hairline-strong)] bg-[var(--pro-surface-1)] ${
        motionPaused
          ? "transition-none"
          : "transition-colors duration-200 hover:border-[var(--pro-lime)]/55"
      } ${
        compact
          ? "gap-3.5 p-4 xl:p-5 [@media(max-height:680px)]:gap-2 [@media(max-height:680px)]:p-3"
          : "gap-5 p-6 sm:p-7"
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 h-3.5 w-3.5 border-t-2 border-l-2 border-[var(--pro-lime)] ${
          motionPaused
            ? "transition-none"
            : "transition-[width,height] duration-200 group-hover:h-4 group-hover:w-4"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 bottom-0 h-3.5 w-3.5 border-r-2 border-b-2 border-[var(--pro-signal)] ${
          motionPaused
            ? "transition-none"
            : "transition-[width,height] duration-200 group-hover:h-4 group-hover:w-4"
        }`}
      />

      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b border-[var(--pro-hairline)] ${
          compact ? "pb-2.5 [@media(max-height:680px)]:pb-1.5" : "pb-3"
        }`}
      >
        <span className="pro-kicker text-[var(--pro-lime)]">
          {featuresLabel}
        </span>
        <span className="font-mono text-[11px] text-[var(--pro-ivory-subtle)]">
          {project.role}
        </span>
      </div>

      <ul
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          compact ? "gap-2 [@media(max-height:680px)]:gap-1.5" : "gap-2.5"
        }`}
      >
        {project.features.map((feature, idx) => (
          <li
            key={feature}
            className="flex items-start gap-2.5 border-l border-[var(--pro-hairline-strong)] pl-3 font-sans text-xs sm:text-sm leading-snug text-[var(--pro-ivory)]"
          >
            <span className="font-mono text-[10px] text-[var(--pro-signal)] tabular-nums pt-0.5">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <div
        className={`border-t border-[var(--pro-hairline)] flex flex-col gap-1 ${
          compact ? "pt-2.5 [@media(max-height:680px)]:pt-2" : "pt-3.5"
        }`}
      >
        <span className="pro-kicker">{focusLabel}</span>
        <p className="font-sans text-xs sm:text-sm text-[var(--pro-ivory-muted)]">
          {project.projectFocus}
        </p>
      </div>
    </div>
  );
}

function ProjectActions({
  project,
  ui,
  transitionClass,
  focusable = true,
  onOpenDetails,
}: {
  project: ProjectEntry;
  ui: ReturnType<typeof getProfessionalUi>;
  transitionClass: string;
  focusable?: boolean;
  onOpenDetails: (slug: string, event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const tabIdx = focusable ? undefined : -1;

  return (
    <div className="flex flex-wrap items-center gap-3 pt-2">
      <button
        type="button"
        tabIndex={tabIdx}
        onClick={(event) => onOpenDetails(project.slug, event)}
        className={`pro-arrow-link inline-flex min-h-11 items-center gap-2.5 border border-[var(--pro-hairline-strong)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pro-ivory)] hover:border-[var(--pro-lime)] hover:text-[var(--pro-lime)] cursor-pointer ${transitionClass}`}
      >
        <span>{ui.projects.viewDetails}</span>
        <span aria-hidden="true" className="pro-arrow-e">
          →
        </span>
      </button>

      {project.liveUrl && (
        <a
          href={project.liveUrl}
          tabIndex={tabIdx}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${ui.projects.visitLive} — ${project.title} (${ui.contact.opensInNewTab})`}
          className={`pro-arrow-link inline-flex min-h-11 items-center gap-2 bg-[var(--pro-signal)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pro-near-black)] hover:bg-[var(--pro-lime)] ${transitionClass}`}
        >
          <span>{ui.projects.visitLive}</span>
          <span aria-hidden="true" className="pro-arrow-ne">
            ↗
          </span>
        </a>
      )}

      {project.repositoryUrl && (
        <a
          href={project.repositoryUrl}
          tabIndex={tabIdx}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${ui.projects.viewRepo} — ${project.title} (${ui.contact.opensInNewTab})`}
          className={`pro-arrow-link inline-flex min-h-11 items-center gap-2 border border-[var(--pro-hairline-strong)] bg-[var(--pro-surface-1)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pro-ivory)] hover:border-[var(--pro-signal)] hover:text-[var(--pro-signal)] ${transitionClass}`}
        >
          <span>{ui.projects.viewRepo}</span>
          <span aria-hidden="true" className="pro-arrow-ne">
            ↗
          </span>
        </a>
      )}
    </div>
  );
}

export function ProProjects() {
  const locale = useLocale();
  const ui = getProfessionalUi(locale);
  const projects = getProfessionalProjects(locale);
  const motionDisabled = useProMotionDisabled();
  const highlightedSlug = useHighlightedProProject();

  const [isDesktopViewport, setIsDesktopViewport] = useState(false);
  const [slideState, setSlideState] = useState<{ index: number; dir: 1 | -1 }>({
    index: 0,
    dir: 1,
  });
  const [displayIndex, setDisplayIndex] = useState(0);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogPanelRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const pinnedStageRef = useRef<HTMLDivElement>(null);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const stageProgressRef = useRef<HTMLDivElement>(null);
  const activeArticleRef = useRef<HTMLElement>(null);
  const activeMediaRef = useRef<HTMLDivElement>(null);
  const activeWipeLineRef = useRef<HTMLSpanElement>(null);
  const activeTextRef = useRef<HTMLDivElement>(null);
  const navLockRef = useRef<{ targetIdx: number; targetY: number } | null>(
    null,
  );
  const lockIdleTimerRef = useRef<number | null>(null);
  const lockMaxTimerRef = useRef<number | null>(null);
  const targetIndexRef = useRef(0);
  const slideDirRef = useRef<1 | -1>(1);
  const isExitingRef = useRef(false);
  const exitTweenRef = useRef<gsap.core.Tween | null>(null);
  const enterTlRef = useRef<gsap.core.Timeline | null>(null);
  const prevAnimatedSlugRef = useRef<string | null>(null);

  const isPinnedShowcase = isDesktopViewport && !motionDisabled;

  const activeSlide = Math.min(
    slideState.index,
    Math.max(0, projects.length - 1),
  );
  const slideDir = slideState.dir;
  const currentStageProject = projects[activeSlide] ?? projects[0];
  const safeDisplayIndex = isPinnedShowcase
    ? Math.min(displayIndex, Math.max(0, projects.length - 1))
    : activeSlide;
  const displayedStageProject = projects[safeDisplayIndex] ?? projects[0];
  const activeIndex = projects.findIndex((p) => p.slug === activeSlug);
  const activeProject = activeIndex >= 0 ? projects[activeIndex] : null;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktopViewport(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    return scheduleProScrollRefresh();
  }, [isPinnedShowcase]);

  useEffect(() => {
    setActiveProProjectIndex(activeSlide);
  }, [activeSlide]);

  useEffect(() => {
    const clearLocks = () => {
      navLockRef.current = null;
      if (lockIdleTimerRef.current !== null) {
        window.clearTimeout(lockIdleTimerRef.current);
        lockIdleTimerRef.current = null;
      }
      if (lockMaxTimerRef.current !== null) {
        window.clearTimeout(lockMaxTimerRef.current);
        lockMaxTimerRef.current = null;
      }
    };

    const onScroll = () => {
      const lock = navLockRef.current;
      if (!lock) return;
      if (Math.abs(window.scrollY - lock.targetY) <= 4) {
        clearLocks();
        return;
      }
      if (lockIdleTimerRef.current !== null) {
        window.clearTimeout(lockIdleTimerRef.current);
      }
      lockIdleTimerRef.current = window.setTimeout(clearLocks, 180);
    };

    const onManualTakeover = () => {
      if (navLockRef.current) clearLocks();
    };

    const onKeyTakeover = (event: KeyboardEvent) => {
      if (
        navLockRef.current &&
        (event.key === "ArrowUp" ||
          event.key === "ArrowDown" ||
          event.key === "PageUp" ||
          event.key === "PageDown" ||
          event.key === "Home" ||
          event.key === "End" ||
          event.key === " ")
      ) {
        clearLocks();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onManualTakeover, { passive: true });
    window.addEventListener("wheel", onManualTakeover, { passive: true });
    window.addEventListener("touchstart", onManualTakeover, { passive: true });
    window.addEventListener("keydown", onKeyTakeover, { passive: true });

    return () => {
      clearLocks();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onManualTakeover);
      window.removeEventListener("wheel", onManualTakeover);
      window.removeEventListener("touchstart", onManualTakeover);
      window.removeEventListener("keydown", onKeyTakeover);
    };
  }, []);

  // Desktop (>=1024px) Pinned Scroll-Driven Storytelling Stage
  // Drives activeSlide as the single authoritative state so preview, title, metadata, actions & rail stay 100% synced.
  useGSAP(
    () => {
      const stage = pinnedStageRef.current;
      if (!stage || !isPinnedShowcase) {
        pinTriggerRef.current = null;
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(`(min-width: 1024px) and ${MOTION_ALLOWED_QUERY}`, () => {
        const getTopPinOffset = () => {
          const headerEl =
            document.querySelector<HTMLElement>(".pro-shell header") ??
            document.querySelector<HTMLElement>("header");
          return Math.round(
            (headerEl?.getBoundingClientRect().height ?? 72) + 8,
          );
        };

        const st = ScrollTrigger.create({
          trigger: stage,
          pin: stage,
          pinSpacing: true,
          start: () => `top ${getTopPinOffset()}px`,
          end: () => `+=${Math.round(window.innerHeight * 2.35)}`,
          scrub: 0.45,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (stageProgressRef.current) {
              stageProgressRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
            }
            if (navLockRef.current) return;
            const nextStep = stepFromProgress(self.progress, projects.length);
            setSlideState((prev) => applySlideStep(prev, nextStep));
          },
        });

        pinTriggerRef.current = st;

        return () => {
          pinTriggerRef.current = null;
          st.kill();
        };
      });

      return () => {
        pinTriggerRef.current = null;
        mm.revert();
      };
    },
    {
      scope: pinnedStageRef,
      dependencies: [isPinnedShowcase, projects.length],
      revertOnUpdate: true,
    },
  );

  // Keep refs synchronized prior to layout-phase GSAP hooks and clean up tweens on mode change/unmount
  useLayoutEffect(() => {
    slideDirRef.current = slideDir;
    targetIndexRef.current = activeSlide;
  }, [activeSlide, slideDir]);

  useEffect(() => {
    if (isPinnedShowcase) return;
    exitTweenRef.current?.kill();
    exitTweenRef.current = null;
    enterTlRef.current?.kill();
    enterTlRef.current = null;
    isExitingRef.current = false;
    prevAnimatedSlugRef.current = null;

    const syncRaf = window.requestAnimationFrame(() => {
      setDisplayIndex((prev) =>
        prev === targetIndexRef.current ? prev : targetIndexRef.current,
      );
    });
    return () => window.cancelAnimationFrame(syncRaf);
  }, [isPinnedShowcase]);

  useEffect(() => {
    return () => {
      exitTweenRef.current?.kill();
      exitTweenRef.current = null;
      enterTlRef.current?.kill();
      enterTlRef.current = null;
      isExitingRef.current = false;
    };
  }, []);

  // Phase 1 of project swap: smooth fade-out of the currently displayed single article before swapping
  useEffect(() => {
    targetIndexRef.current = activeSlide;
    if (!isPinnedShowcase) return;

    const articleEl = activeArticleRef.current;

    if (displayIndex === activeSlide) {
      if (isExitingRef.current) {
        exitTweenRef.current?.kill();
        exitTweenRef.current = null;
        isExitingRef.current = false;
        if (articleEl) {
          gsap.to(articleEl, {
            opacity: 1,
            y: 0,
            duration: 0.2,
            ease: "power2.out",
            force3D: true,
            clearProps: "transform,opacity,willChange",
          });
        }
      }
      return;
    }

    // Preserve active fade-out during rapid switching; onComplete jumps directly to latest targetIndexRef
    if (isExitingRef.current) return;

    if (!articleEl) {
      const rafId = window.requestAnimationFrame(() => {
        setDisplayIndex(targetIndexRef.current);
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    enterTlRef.current?.kill();
    enterTlRef.current = null;
    isExitingRef.current = true;

    exitTweenRef.current = gsap.to(articleEl, {
      opacity: 0,
      y: -8,
      duration: 0.16,
      ease: "power2.out",
      force3D: true,
      onComplete: () => {
        exitTweenRef.current = null;
        isExitingRef.current = false;
        setDisplayIndex(targetIndexRef.current);
      },
    });
  }, [activeSlide, displayIndex, isPinnedShowcase]);

  // Phase 2 of project swap: cinematic fade-in with subtle upward movement, image mask wipe & scale settle
  useGSAP(
    () => {
      const articleEl = activeArticleRef.current;
      const activeSlugKey = displayedStageProject?.slug ?? null;
      if (!isPinnedShowcase || !activeSlugKey || !articleEl) return;

      if (prevAnimatedSlugRef.current === null) {
        prevAnimatedSlugRef.current = activeSlugKey;
        return;
      }
      if (prevAnimatedSlugRef.current === activeSlugKey) return;
      prevAnimatedSlugRef.current = activeSlugKey;

      const dir = slideDirRef.current;
      const mediaEl = activeMediaRef.current;
      const wipeLineEl = activeWipeLineRef.current;
      const textEl = activeTextRef.current;
      const visualEl = mediaEl?.querySelector<HTMLElement>(
        "[data-project-visual]",
      );
      const titleEl = textEl?.querySelector<HTMLElement>("[data-stage-title]");
      const metaEl = textEl?.querySelector<HTMLElement>("[data-stage-meta]");
      const descEl = textEl?.querySelector<HTMLElement>("[data-stage-desc]");
      const techEls = textEl
        ? Array.from(textEl.querySelectorAll<HTMLElement>("[data-stage-tech]"))
        : [];
      const actionsEl = textEl?.querySelector<HTMLElement>(
        "[data-stage-actions]",
      );

      const forwardClip = "inset(100% 0% 0% 0%)";
      const backwardClip = "inset(0% 0% 100% 0%)";

      const tl = gsap.timeline({
        defaults: {
          clearProps: "transform,opacity,clipPath,willChange",
        },
      });
      enterTlRef.current = tl;

      tl.fromTo(
        articleEl,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          ease: "power2.out",
          force3D: true,
        },
        0,
      );

      if (wipeLineEl) {
        tl.fromTo(
          wipeLineEl,
          {
            scaleX: 0,
            opacity: 0.95,
            transformOrigin: dir === 1 ? "0% 50%" : "100% 50%",
          },
          {
            scaleX: 1,
            opacity: 0.95,
            duration: 0.24,
            ease: PRO_MOTION.ease.expo,
            force3D: true,
          },
          0,
        ).to(
          wipeLineEl,
          {
            scaleX: 0,
            opacity: 0,
            transformOrigin: dir === 1 ? "100% 50%" : "0% 50%",
            duration: 0.22,
            ease: "power2.in",
            force3D: true,
          },
          0.22,
        );
      }

      if (mediaEl) {
        tl.fromTo(
          mediaEl,
          {
            opacity: 0,
            clipPath: dir === 1 ? forwardClip : backwardClip,
          },
          {
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.46,
            ease: PRO_MOTION.ease.editorial,
            force3D: true,
          },
          0.02,
        );
      }

      if (visualEl) {
        tl.fromTo(
          visualEl,
          { scale: 1.045 },
          {
            scale: 1,
            duration: 0.54,
            ease: PRO_MOTION.ease.editorial,
            force3D: true,
          },
          0.02,
        );
      }

      if (titleEl) {
        tl.fromTo(
          titleEl,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.34,
            ease: PRO_MOTION.ease.editorial,
            force3D: true,
          },
          0.06,
        );
      }

      if (metaEl) {
        tl.fromTo(
          metaEl,
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.3,
            ease: PRO_MOTION.ease.editorial,
            force3D: true,
          },
          0.09,
        );
      }

      if (descEl) {
        tl.fromTo(
          descEl,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.34,
            ease: PRO_MOTION.ease.editorial,
            force3D: true,
          },
          0.12,
        );
      }

      if (techEls.length > 0) {
        tl.fromTo(
          techEls,
          { opacity: 0, y: 6 },
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            stagger: 0.022,
            ease: PRO_MOTION.ease.editorial,
            force3D: true,
          },
          0.16,
        );
      }

      if (actionsEl) {
        tl.fromTo(
          actionsEl,
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.3,
            ease: PRO_MOTION.ease.editorial,
            force3D: true,
          },
          0.2,
        );
      }

      return () => {
        if (enterTlRef.current === tl) {
          enterTlRef.current = null;
        }
        tl.kill();
      };
    },
    {
      scope: activeArticleRef,
      dependencies: [displayedStageProject?.slug, isPinnedShowcase],
      revertOnUpdate: true,
    },
  );

  // Register cross-section jump target for Skills -> Projects & Chapter Rail navigation
  useEffect(() => {
    const startNavLock = (idx: number, targetY: number, instant: boolean) => {
      if (lockIdleTimerRef.current !== null) {
        window.clearTimeout(lockIdleTimerRef.current);
      }
      if (lockMaxTimerRef.current !== null) {
        window.clearTimeout(lockMaxTimerRef.current);
      }
      if (instant) {
        navLockRef.current = null;
        return;
      }
      navLockRef.current = { targetIdx: idx, targetY };
      lockIdleTimerRef.current = window.setTimeout(() => {
        navLockRef.current = null;
        lockIdleTimerRef.current = null;
      }, 180);
      lockMaxTimerRef.current = window.setTimeout(() => {
        navLockRef.current = null;
        lockMaxTimerRef.current = null;
      }, 2400);
    };

    return registerProProjectJumpHandler((slug, instant) => {
      const idx = projects.findIndex((p) => p.slug === slug);
      if (idx < 0) return false;

      if (isPinnedShowcase && pinTriggerRef.current) {
        const st = pinTriggerRef.current;
        const stepProgress = PIN_STEP_JUMP_PROGRESS[idx] ?? 0.1;
        const targetY = Math.round(
          st.start + (st.end - st.start) * stepProgress,
        );
        startNavLock(idx, targetY, instant);
        setSlideState((prev) => applySlideStep(prev, idx));
        setActiveProProjectIndex(idx);
        window.scrollTo({
          top: targetY,
          behavior: instant ? "auto" : "smooth",
        });
        return true;
      }

      const fallbackEl = document.getElementById(`project-${slug}`);
      if (fallbackEl) {
        setSlideState((prev) => applySlideStep(prev, idx));
        setActiveProProjectIndex(idx);
        const headerHeight =
          document.querySelector<HTMLElement>(".pro-shell header")
            ?.getBoundingClientRect().height ?? 72;
        const rect = fallbackEl.getBoundingClientRect();
        const targetTop = Math.max(
          0,
          Math.round(rect.top + window.scrollY - headerHeight - 20),
        );
        window.scrollTo({
          top: targetTop,
          behavior: instant ? "auto" : "smooth",
        });
        return true;
      }
      return false;
    });
  }, [isPinnedShowcase, projects]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!activeSlug) {
      if (dialog.open) dialog.close();
      return;
    }

    const rootEl = document.documentElement;
    const scrollbarWidth = window.innerWidth - rootEl.clientWidth;
    const prevPaddingRight = rootEl.style.paddingRight;

    if (scrollbarWidth > 0) {
      rootEl.style.paddingRight = `${scrollbarWidth}px`;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      rootEl.style.paddingRight = prevPaddingRight;
    };
  }, [activeSlug]);

  function scrollToPinnedStep(idx: number) {
    const st = pinTriggerRef.current;
    const targetProject = projects[idx];
    if (targetProject) {
      setHighlightedProProject(targetProject.slug);
    }
    setSlideState((prev) => applySlideStep(prev, idx));
    setActiveProProjectIndex(idx);
    if (!st) return;

    const stepProgress = PIN_STEP_JUMP_PROGRESS[idx] ?? 0.1;
    const targetY = Math.round(st.start + (st.end - st.start) * stepProgress);
    const instant = motionDisabled;
    if (lockIdleTimerRef.current !== null) {
      window.clearTimeout(lockIdleTimerRef.current);
    }
    if (lockMaxTimerRef.current !== null) {
      window.clearTimeout(lockMaxTimerRef.current);
    }
    if (!instant) {
      navLockRef.current = { targetIdx: idx, targetY };
      lockIdleTimerRef.current = window.setTimeout(() => {
        navLockRef.current = null;
        lockIdleTimerRef.current = null;
      }, 180);
      lockMaxTimerRef.current = window.setTimeout(() => {
        navLockRef.current = null;
        lockMaxTimerRef.current = null;
      }, 2400);
    } else {
      navLockRef.current = null;
    }

    window.scrollTo({
      top: targetY,
      behavior: instant ? "auto" : "smooth",
    });
  }

  function openProject(slug: string, event: MouseEvent<HTMLButtonElement>) {
    closingRef.current = false;
    triggerRef.current = event.currentTarget;
    setHighlightedProProject(slug);
    setActiveSlug(slug);
  }

  function closeProject() {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;

    const panel = dialogPanelRef.current;
    if (
      motionDisabled ||
      !panel ||
      typeof panel.animate !== "function" ||
      closingRef.current
    ) {
      closingRef.current = false;
      dialog.close();
      return;
    }

    closingRef.current = true;
    const anim = panel.animate(
      [
        { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
        { opacity: 0, transform: "translate3d(0, 10px, 0) scale(0.985)" },
      ],
      {
        duration: 150,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      },
    );

    const finalizeClose = () => {
      closingRef.current = false;
      if (dialog.open) {
        dialog.close();
      }
    };

    anim.onfinish = finalizeClose;
    anim.oncancel = finalizeClose;
  }

  function handleDialogClose() {
    closingRef.current = false;
    setActiveSlug(null);
    triggerRef.current?.focus();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      closeProject();
    }
  }

  const transitionClass = motionDisabled
    ? "transition-none"
    : "transition-[color,background-color,border-color,opacity,transform] duration-200 ease-out";

  const featuredProject = projects[0];
  const secondaryVisualProjects = projects
    .slice(1)
    .filter((project) => Boolean(project.previewImage));
  const editorialSpecProjects = projects
    .slice(1)
    .filter((project) => !project.previewImage);

  return (
    <section
      id="projects"
      aria-labelledby="pro-projects-title"
      className="border-b border-[var(--pro-hairline)] bg-[var(--pro-near-black)] text-[var(--pro-ivory)]"
    >
      <ProMotionScope>
        <div className="pro-container pt-14 pb-16 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-20 flex flex-col gap-10 lg:gap-12">
          {/* Editorial Section Header */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <span
                key={`projects-eyebrow-${locale}`}
                className="pro-kicker text-[var(--pro-signal)] inline-block tabular-nums"
                data-pro-scramble
              >
                03 / {ui.projects.eyebrow}
              </span>
              <span
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pro-ivory-subtle)] tabular-nums"
                data-pro-blur
              >
                {String(projects.length).padStart(2, "0")} {ui.projects.eyebrow}
              </span>
            </div>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <h2
                key={`projects-title-${locale}`}
                id="pro-projects-title"
                data-pro-mask
                className="pro-display-section text-[var(--pro-ivory)]"
              >
                {ui.projects.title}
              </h2>

              <p
                data-pro-blur
                className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)] max-w-md"
              >
                {ui.projects.subtitle}
              </p>
            </div>

            <div
              data-pro-line
              aria-hidden="true"
              className="mt-2 h-px w-full bg-[var(--pro-hairline-strong)]"
            />
          </div>

          {isPinnedShowcase ? (
            /* DESKTOP (>=1024px) PINNED SCROLLTELLING SHOWCASE */
            <div
              ref={pinnedStageRef}
              className="relative grid grid-cols-12 gap-8 xl:gap-10 items-start py-2 lg:min-h-[min(calc(100svh-var(--pro-nav-height)-1rem),780px)]"
            >
              {/* Left Persistent Index & Chapter Selector */}
              <div className="col-span-4 flex flex-col justify-between gap-4 border-r border-[var(--pro-hairline)] pr-6 xl:pr-8 self-stretch py-1 min-h-0">
                <div className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="overflow-hidden">
                      <span
                        key={`${currentStageProject?.index}-${slideDir}`}
                        className={`block font-sans text-6xl xl:text-7xl font-bold tracking-tighter text-[var(--pro-lime)] tabular-nums leading-none ${
                          motionDisabled
                            ? ""
                            : slideDir === 1
                              ? "pro-index-swap"
                              : "pro-index-swap-prev"
                        }`}
                      >
                        {currentStageProject?.index}
                      </span>
                    </div>
                    <span
                      key={`${currentStageProject?.category}-${slideDir}`}
                      className={`font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pro-signal)] text-right ${
                        motionDisabled
                          ? ""
                          : slideDir === 1
                            ? "pro-index-swap"
                            : "pro-index-swap-prev"
                      }`}
                    >
                      {currentStageProject?.category}
                    </span>
                  </div>

                  {/* Scrubbed Chapter Progress Track */}
                  <div
                    aria-hidden="true"
                    className="h-[2px] w-full bg-[var(--pro-hairline)] overflow-hidden mt-2"
                  >
                    <div
                      ref={stageProgressRef}
                      style={{ transform: "scaleX(0)" }}
                      className="h-full w-full origin-left bg-gradient-to-r from-[var(--pro-signal)] to-[var(--pro-lime)] will-change-transform"
                    />
                  </div>
                </div>

                {/* Clickable & Keyboard-Accessible Chapter Index (01..04) */}
                <nav aria-label={ui.projects.caseIndexAria}>
                  <ol className="flex flex-col border-t border-[var(--pro-hairline)]">
                    {projects.map((project, idx) => {
                      const isActive = activeSlide === idx;
                      const isLinked = highlightedSlug === project.slug;
                      return (
                        <li
                          key={project.slug}
                          className="border-b border-[var(--pro-hairline)]"
                        >
                          <button
                            type="button"
                            aria-current={isActive ? "step" : undefined}
                            onClick={() => scrollToPinnedStep(idx)}
                            className={`relative w-full flex items-baseline justify-between gap-3 py-3 pl-3 pr-2 text-left cursor-pointer ${transitionClass} ${
                              isActive
                                ? "bg-[var(--pro-surface-1)]/70 text-[var(--pro-ivory)]"
                                : "text-[var(--pro-ivory-subtle)] hover:bg-[var(--pro-surface-1)]/35 hover:text-[var(--pro-ivory)]"
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none absolute top-0 bottom-0 left-0 w-[2px] origin-top ${transitionClass} ${
                                isActive
                                  ? "scale-y-100 bg-gradient-to-b from-[var(--pro-lime)] to-[var(--pro-signal)]"
                                  : "scale-y-0 bg-transparent"
                              }`}
                            />
                            <span className="flex items-baseline gap-3 min-w-0">
                              <span
                                className={`font-mono text-xs tabular-nums ${
                                  isActive
                                    ? "font-bold text-[var(--pro-lime)]"
                                    : "text-[var(--pro-ivory-subtle)]"
                                }`}
                              >
                                {project.index}
                              </span>
                              <span className="font-sans text-sm xl:text-base font-semibold truncate">
                                {project.title}
                              </span>
                            </span>
                            <span
                              aria-hidden="true"
                              className={`font-mono text-[10px] uppercase tracking-[0.12em] shrink-0 ${
                                isActive
                                  ? "text-[var(--pro-lime)]"
                                  : isLinked
                                    ? "text-[var(--pro-signal)]"
                                    : "text-transparent"
                              }`}
                            >
                              {isActive ? "●" : isLinked ? "◆" : ""}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </nav>

                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--pro-ivory-subtle)]">
                  {ui.projects.scrollHintDesktop}
                </p>
              </div>

              {/* Right Active Storytelling Panel (single source of truth synced with activeSlide) */}
              <div className="col-span-8 relative grid min-h-0 items-start content-start py-1">
                {displayedStageProject && (
                  <article
                    key={displayedStageProject.slug}
                    id={`project-${displayedStageProject.slug}`}
                    ref={activeArticleRef}
                    className={`flex flex-col gap-3 min-h-0 ${
                      highlightedSlug === displayedStageProject.slug
                        ? "ring-1 ring-[var(--pro-lime)]/45 ring-offset-6 ring-offset-[var(--pro-near-black)]"
                        : ""
                    }`}
                  >
                    <div ref={activeMediaRef} className="relative min-h-0 shrink">
                      {/* Directional Wipe Accent Beam along Top Edge */}
                      <span
                        ref={activeWipeLineRef}
                        aria-hidden="true"
                        style={{ opacity: 0, transform: "scaleX(0)" }}
                        className="pointer-events-none absolute top-0 inset-x-0 z-30 h-[2px] bg-gradient-to-r from-[var(--pro-signal)] via-[var(--pro-lime)] to-[var(--pro-signal)] will-change-transform"
                      />
                      {displayedStageProject.previewImage ? (
                        <ProjectMediaFrame
                          project={displayedStageProject}
                          featuredLabel={ui.projects.featuredBadge}
                          motionPaused={motionDisabled}
                          sizes="(max-width: 1279px) 58vw, 780px"
                          fitViewport
                          eager
                        />
                      ) : (
                        <EditorialSpecBoard
                          project={displayedStageProject}
                          featuresLabel={ui.projects.featuresLabel}
                          focusLabel={ui.projects.focusLabel}
                          compact
                          motionPaused={motionDisabled}
                        />
                      )}
                    </div>

                    <div
                      ref={activeTextRef}
                      className="flex flex-col gap-2 shrink-0"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <div data-stage-title className="min-w-0">
                          <h3 className="font-sans text-xl xl:text-2xl font-bold tracking-tight text-[var(--pro-ivory)] leading-tight">
                            {displayedStageProject.title}
                          </h3>
                          <p className="font-sans text-xs xl:text-sm font-medium text-[var(--pro-lime)]">
                            {displayedStageProject.subtitle}
                          </p>
                        </div>
                        <span
                          data-stage-meta
                          className="font-mono text-[11px] text-[var(--pro-ivory-subtle)]"
                        >
                          {displayedStageProject.status}
                        </span>
                      </div>

                      <p
                        data-stage-desc
                        className="font-sans text-xs xl:text-sm leading-relaxed text-[var(--pro-ivory-muted)] max-w-2xl line-clamp-2"
                      >
                        {displayedStageProject.objective}
                      </p>

                      <ul className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-[var(--pro-ivory-subtle)]">
                        {displayedStageProject.technologies.map((tech) => (
                          <li
                            key={tech}
                            data-stage-tech
                            className="inline-flex items-center gap-1.5"
                          >
                            <span
                              aria-hidden="true"
                              className="size-1 bg-[var(--pro-signal)]"
                            />
                            <span>{tech}</span>
                          </li>
                        ))}
                      </ul>

                      <div data-stage-actions>
                        <ProjectActions
                          project={displayedStageProject}
                          ui={ui}
                          transitionClass={transitionClass}
                          focusable
                          onOpenDetails={openProject}
                        />
                      </div>
                    </div>
                  </article>
                )}
              </div>
            </div>
          ) : (
            /* MOBILE, TABLET (<1024px) & MOTION-OFF VERTICAL NATURAL FLOW */
            <div className="flex flex-col gap-12">
              {featuredProject && (
                <article
                  id={`project-${featuredProject.slug}`}
                  data-pro-reveal
                  className={`grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-center ${
                    highlightedSlug === featuredProject.slug
                      ? "border-l-2 border-[var(--pro-lime)] pl-4"
                      : ""
                  }`}
                >
                  <div className="lg:col-span-7" data-pro-image-reveal>
                    <ProjectMediaFrame
                      project={featuredProject}
                      featuredLabel={ui.projects.featuredBadge}
                      motionPaused={motionDisabled}
                      sizes="(max-width: 1023px) 100vw, 740px"
                    />
                  </div>

                  <div className="lg:col-span-5 flex flex-col gap-5">
                    <div className="flex items-baseline justify-between gap-4 border-b border-[var(--pro-hairline)] pb-4">
                      <span className="font-sans text-4xl sm:text-5xl font-bold tracking-tighter text-[var(--pro-lime)] tabular-nums leading-none">
                        {featuredProject.index}
                      </span>
                      <div className="text-right flex flex-col gap-0.5">
                        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pro-signal)]">
                          {featuredProject.category}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--pro-ivory-subtle)]">
                          {featuredProject.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <h3
                        key={`${locale}-${featuredProject.slug}`}
                        data-pro-mask
                        className="font-sans text-3xl sm:text-4xl font-bold tracking-tight text-[var(--pro-ivory)]"
                      >
                        {featuredProject.title}
                      </h3>
                      <p className="font-sans text-base font-medium text-[var(--pro-ivory-muted)]">
                        {featuredProject.subtitle}
                      </p>
                    </div>

                    <p
                      data-pro-blur
                      className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)] text-pretty"
                    >
                      {featuredProject.objective}
                    </p>

                    <div className="border-l-2 border-[var(--pro-signal)] pl-4 flex flex-col gap-1">
                      <span className="pro-kicker">
                        {ui.projects.focusLabel}
                      </span>
                      <p className="font-sans text-xs sm:text-sm text-[var(--pro-ivory)]">
                        {featuredProject.projectFocus}
                      </p>
                    </div>

                    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 font-mono text-xs text-[var(--pro-ivory-subtle)]">
                      {featuredProject.technologies.map((tech) => (
                        <li
                          key={tech}
                          className="inline-flex items-center gap-2"
                        >
                          <span
                            aria-hidden="true"
                            className="size-1 bg-[var(--pro-lime)]"
                          />
                          <span>{tech}</span>
                        </li>
                      ))}
                    </ul>

                    <ProjectActions
                      project={featuredProject}
                      ui={ui}
                      transitionClass={transitionClass}
                      onOpenDetails={openProject}
                    />
                  </div>
                </article>
              )}

              {secondaryVisualProjects.length > 0 && (
                <div className="flex flex-col">
                  {secondaryVisualProjects.map((project, idx) => {
                    const mediaOnLeft = idx % 2 === 1;
                    const isHighlighted = highlightedSlug === project.slug;
                    return (
                      <article
                        key={project.slug}
                        id={`project-${project.slug}`}
                        data-pro-reveal
                        className={`border-t border-[var(--pro-hairline)] py-10 sm:py-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-center ${
                          isHighlighted
                            ? "border-l-2 border-l-[var(--pro-lime)] pl-4"
                            : ""
                        }`}
                      >
                        <div
                          data-pro-image-reveal
                          className={`lg:col-span-6 ${
                            mediaOnLeft ? "lg:order-1" : "lg:order-2"
                          }`}
                        >
                          <ProjectMediaFrame
                            project={project}
                            featuredLabel={ui.projects.featuredBadge}
                            motionPaused={motionDisabled}
                            sizes="(max-width: 1023px) 100vw, 620px"
                          />
                        </div>

                        <div
                          className={`lg:col-span-6 flex flex-col gap-5 ${
                            mediaOnLeft ? "lg:order-2" : "lg:order-1"
                          }`}
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--pro-hairline)] pb-3">
                            <span className="font-sans text-3xl sm:text-4xl font-bold tracking-tighter text-[var(--pro-signal)] tabular-nums leading-none">
                              {project.index}
                            </span>
                            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pro-ivory-muted)]">
                              {project.category} · {project.status}
                            </span>
                          </div>

                          <div className="flex flex-col gap-1">
                            <h3
                              key={`${locale}-${project.slug}`}
                              data-pro-mask
                              className="font-sans text-2xl sm:text-3xl font-bold tracking-tight text-[var(--pro-ivory)]"
                            >
                              {project.title}
                            </h3>
                            <p className="font-sans text-sm sm:text-base font-medium text-[var(--pro-lime)]">
                              {project.subtitle}
                            </p>
                          </div>

                          <p
                            data-pro-blur
                            className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)] text-pretty"
                          >
                            {project.objective}
                          </p>

                          <p className="font-sans text-xs sm:text-sm leading-relaxed text-[var(--pro-ivory-subtle)]">
                            {project.contribution}
                          </p>

                          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs text-[var(--pro-ivory-muted)]">
                            {project.technologies.map((tech) => (
                              <li
                                key={tech}
                                className="inline-flex items-center gap-2"
                              >
                                <span
                                  aria-hidden="true"
                                  className="size-1 bg-[var(--pro-signal)]"
                                />
                                <span>{tech}</span>
                              </li>
                            ))}
                          </ul>

                          <ProjectActions
                            project={project}
                            ui={ui}
                            transitionClass={transitionClass}
                            onOpenDetails={openProject}
                          />
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {editorialSpecProjects.map((project) => {
                const isHighlighted = highlightedSlug === project.slug;
                return (
                  <article
                    key={project.slug}
                    id={`project-${project.slug}`}
                    data-pro-reveal
                    className={`border-t border-[var(--pro-hairline)] pt-10 sm:pt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-start ${
                      isHighlighted
                        ? "border-l-2 border-l-[var(--pro-lime)] pl-4"
                        : ""
                    }`}
                  >
                    <div className="lg:col-span-5 flex flex-col gap-4">
                      <div className="flex items-baseline gap-4">
                        <span className="font-sans text-4xl sm:text-5xl font-bold tracking-tighter text-[var(--pro-lime)] tabular-nums leading-none">
                          {project.index}
                        </span>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pro-signal)]">
                            {project.category}
                          </span>
                          <span className="font-mono text-[11px] text-[var(--pro-ivory-subtle)]">
                            {project.status}
                          </span>
                        </div>
                      </div>

                      <div>
                        <h3
                          key={`${locale}-${project.slug}`}
                          data-pro-mask
                          className="font-sans text-2xl sm:text-3xl font-bold tracking-tight text-[var(--pro-ivory)]"
                        >
                          {project.title}
                        </h3>
                        <p className="font-sans text-sm sm:text-base font-medium text-[var(--pro-ivory-muted)] mt-1">
                          {project.subtitle}
                        </p>
                      </div>

                      <p className="font-mono text-xs text-[var(--pro-ivory-subtle)]">
                        {project.role}
                      </p>
                    </div>

                    <div className="lg:col-span-7 flex flex-col gap-5">
                      <p
                        data-pro-blur
                        className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)]"
                      >
                        {project.objective}
                      </p>

                      <div data-pro-image-reveal>
                        <EditorialSpecBoard
                          project={project}
                          featuresLabel={ui.projects.featuresLabel}
                          focusLabel={ui.projects.focusLabel}
                          motionPaused={motionDisabled}
                        />
                      </div>

                      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs text-[var(--pro-ivory-subtle)]">
                        {project.technologies.map((tech) => (
                          <li
                            key={tech}
                            className="inline-flex items-center gap-2"
                          >
                            <span
                              aria-hidden="true"
                              className="size-1 bg-[var(--pro-signal)]"
                            />
                            <span>{tech}</span>
                          </li>
                        ))}
                      </ul>

                      <ProjectActions
                        project={project}
                        ui={ui}
                        transitionClass={transitionClass}
                        onOpenDetails={openProject}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </ProMotionScope>

      {/* Accessible Project Detail Dialog */}
      <dialog
        ref={dialogRef}
        onCancel={(event) => {
          if (!motionDisabled) {
            event.preventDefault();
            closeProject();
          }
        }}
        onClose={handleDialogClose}
        onClick={handleBackdropClick}
        aria-labelledby="pro-project-dialog-title"
        className="m-auto w-[calc(100%-1.5rem)] max-w-3xl border border-[var(--pro-hairline-strong)] bg-[var(--pro-surface-1)] text-[var(--pro-ivory)] p-0 shadow-2xl backdrop:bg-black/80"
      >
        {activeProject && (
          <div
            ref={dialogPanelRef}
            className={`flex max-h-[85dvh] flex-col gap-6 overflow-y-auto p-6 sm:p-8 ${
              motionDisabled ? "" : "pro-dialog-enter"
            }`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--pro-hairline)] pb-5">
              <div className="flex flex-col gap-1.5">
                <span className="pro-kicker text-[var(--pro-signal)]">
                  {activeProject.index} · {activeProject.category}
                </span>
                <h3
                  id="pro-project-dialog-title"
                  className="font-sans text-2xl sm:text-3xl font-bold tracking-tight text-[var(--pro-ivory)]"
                >
                  {activeProject.title}
                </h3>
                <p className="font-sans text-sm font-medium text-[var(--pro-lime)]">
                  {activeProject.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={closeProject}
                aria-label={ui.projects.closeModal}
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center border border-[var(--pro-hairline-strong)] bg-[var(--pro-near-black)] font-mono text-sm font-semibold text-[var(--pro-ivory)] hover:border-[var(--pro-lime)] hover:text-[var(--pro-lime)] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {activeProject.previewImage && (
              <ProjectMediaFrame
                project={activeProject}
                featuredLabel={ui.projects.featuredBadge}
                motionPaused={motionDisabled}
                sizes="(max-width: 767px) 92vw, 720px"
              />
            )}

            <dl className="grid grid-cols-1 gap-4 border-b border-[var(--pro-hairline)] pb-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <dt className="pro-kicker">{ui.projects.roleLabel}</dt>
                <dd className="font-sans text-sm font-medium text-[var(--pro-ivory)]">
                  {activeProject.role}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="pro-kicker">{ui.projects.statusLabel}</dt>
                <dd className="font-sans text-sm font-medium text-[var(--pro-ivory)]">
                  {activeProject.status}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-2">
              <h4 className="pro-kicker text-[var(--pro-lime)]">
                {ui.projects.objectiveLabel}
              </h4>
              <p className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)]">
                {activeProject.objective}
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <h4 className="pro-kicker text-[var(--pro-lime)]">
                {ui.projects.featuresLabel}
              </h4>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeProject.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 border-b border-[var(--pro-hairline)] py-2 font-sans text-xs sm:text-sm text-[var(--pro-ivory)]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1 shrink-0 bg-[var(--pro-lime)]"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-2">
              <h4 className="pro-kicker text-[var(--pro-lime)]">
                {ui.projects.contributionLabel}
              </h4>
              <p className="font-sans text-sm leading-relaxed text-[var(--pro-ivory-muted)]">
                {activeProject.contribution}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h4 className="pro-kicker text-[var(--pro-lime)]">
                {ui.projects.stackLabel}
              </h4>
              <ul className="flex flex-wrap gap-2">
                {activeProject.technologies.map((tech) => (
                  <li
                    key={tech}
                    className="border border-[var(--pro-hairline-strong)] bg-[var(--pro-near-black)] px-2.5 py-1 font-mono text-xs text-[var(--pro-ivory)]"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--pro-hairline)] pt-5">
              <div className="flex flex-wrap items-center gap-3">
                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center gap-2 bg-[var(--pro-signal)] px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pro-near-black)] hover:bg-[var(--pro-lime)] ${transitionClass}`}
                  >
                    <span>{ui.projects.visitLive}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}

                {activeProject.repositoryUrl && (
                  <a
                    href={activeProject.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center gap-2 border border-[var(--pro-hairline-strong)] px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pro-ivory)] hover:border-[var(--pro-signal)] hover:text-[var(--pro-signal)] ${transitionClass}`}
                  >
                    <span>{ui.projects.viewRepo}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={closeProject}
                className="inline-flex min-h-11 items-center border border-[var(--pro-hairline-strong)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pro-ivory-muted)] hover:border-[var(--pro-lime)] hover:text-[var(--pro-ivory)] cursor-pointer"
              >
                {ui.projects.closeModal}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
