"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import type { MilestoneEntry } from "@/data/activity";
import { useRpgTilt } from "@/components/rpg/motion/use-rpg-tilt";
import { notifyRpgTargetTransform } from "@/lib/rpg/cursor-sync";
import { RpgSplitReveal } from "@/components/rpg/typography/rpg-split-reveal";
import { RpgBlurReveal } from "@/components/rpg/typography/rpg-blur-reveal";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { ScrollTrigger } from "@/lib/motion/gsap";
import { useRpgReducedMotion } from "@/lib/rpg/reduced-motion";

interface MilestoneCatalogProps {
  entries: readonly MilestoneEntry[];
  dialogTitlePrefix: string;
  accentTone?: "turquoise" | "lavender";
  scrubPreset?: "collection" | "archive";
  topContent?: ReactNode;
  syncStickyBackdrop?: boolean;
}

let sharedRefreshRafId = 0;
let sharedRefreshTimerId: number | null = null;
let hasCompletedInitialRefresh = false;
let activeCatalogInstances = 0;

function scheduleCoalescedScrollTriggerRefresh() {
  if (typeof window === "undefined") return;
  if (!hasCompletedInitialRefresh) {
    if (sharedRefreshRafId !== 0) return;
    sharedRefreshRafId = window.requestAnimationFrame(() => {
      sharedRefreshRafId = 0;
      hasCompletedInitialRefresh = true;
      ScrollTrigger.refresh();
    });
    return;
  }

  if (sharedRefreshTimerId !== null) {
    window.clearTimeout(sharedRefreshTimerId);
  }
  sharedRefreshTimerId = window.setTimeout(() => {
    sharedRefreshTimerId = null;
    ScrollTrigger.refresh();
  }, 120);
}

function cancelCoalescedScrollTriggerRefresh() {
  if (typeof window === "undefined") return;
  if (sharedRefreshRafId !== 0) {
    window.cancelAnimationFrame(sharedRefreshRafId);
    sharedRefreshRafId = 0;
  }
  if (sharedRefreshTimerId !== null) {
    window.clearTimeout(sharedRefreshTimerId);
    sharedRefreshTimerId = null;
  }
}

const cardAccentThemes = [
  {
    border: "border-turquoise/80 hover:border-turquoise",
    accentText: "text-turquoise",
    badgeBg: "bg-turquoise/15 text-turquoise border-turquoise/50",
  },
  {
    border: "border-sunset-orange/80 hover:border-sunset-orange",
    accentText: "text-sunset-orange",
    badgeBg: "bg-sunset-orange/15 text-sunset-orange border-sunset-orange/50",
  },
  {
    border: "border-lavender/80 hover:border-lavender",
    accentText: "text-lavender",
    badgeBg: "bg-lavender/15 text-lavender border-lavender/50",
  },
  {
    border: "border-meadow-green/80 hover:border-meadow-green",
    accentText: "text-meadow-green",
    badgeBg: "bg-meadow-green/15 text-meadow-green border-meadow-green/50",
  },
] as const;

function MilestoneCatalogCard({
  borderClass,
  accentText,
  hasDetails,
  entry,
  transitionClass,
  inspectCardAria,
  inspectDetailsLabel,
  openLinkAria,
  cardContent,
  onOpen,
}: {
  borderClass: string;
  accentText: string;
  hasDetails: boolean;
  entry: MilestoneEntry;
  transitionClass: string;
  inspectCardAria: string;
  inspectDetailsLabel: string;
  openLinkAria: string;
  cardContent: ReactNode;
  onOpen: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const cardRef = useRef<HTMLElement>(null);

  useRpgTilt(cardRef, {
    resetKey: entry.id,
    maxTilt: 5,
    perspective: 800,
    hoverScale: 1.012,
    smoothing: 0.18,
  });

  return (
    <article
      ref={cardRef}
      data-pixel-frame
      className={`group flex-1 w-full rounded bg-deep-blue border-2 ${borderClass} rpg-shadow rpg-tilt-card rpg-project-card flex flex-col ${transitionClass}`}
    >
      <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[inherit]">
        <span aria-hidden="true" className="rpg-tilt-highlight" />
        {hasDetails ? (
          <button
            type="button"
            onClick={onOpen}
            aria-label={inspectCardAria}
            className="w-full flex-1 flex flex-col justify-start text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pixel-yellow"
          >
            {cardContent}
          </button>
        ) : (
          cardContent
        )}

        {(hasDetails || entry.linkUrl) && (
          <div className="w-full px-4 py-2 border-t border-outline-variant flex items-center justify-between gap-2 bg-midnight-navy/35">
            {hasDetails && (
              <button
                type="button"
                onClick={onOpen}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-xs font-label text-label-sm text-on-surface-variant hover:text-warm-cream cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
                  entry.linkUrl ? "" : "w-full justify-between"
                } ${transitionClass}`}
              >
                <span>{inspectDetailsLabel}</span>
                <span
                  aria-hidden="true"
                  className={`font-label text-label-md ${accentText}`}
                >
                  →
                </span>
              </button>
            )}

            {entry.linkUrl && (
              <a
                href={entry.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={openLinkAria}
                className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xs border border-turquoise/75 bg-midnight-navy px-2.5 py-1 font-label text-[11px] font-semibold text-turquoise hover:bg-turquoise hover:text-midnight-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
              >
                <span>{entry.linkLabel ?? "View Link"}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export function MilestoneCatalog({
  entries,
  dialogTitlePrefix,
  accentTone = "turquoise",
  scrubPreset = "collection",
  topContent,
  syncStickyBackdrop = false,
}: MilestoneCatalogProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [stickyActive, setStickyActive] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef({
    stickyActive: false,
    maxScrollX: 0,
    scrollableDistance: 0,
    stickyTop: 80,
    runwayHeight: 0,
    tailPx: 0,
    currentX: 0,
    targetX: 0,
  });

  const motionPaused = useGlobalMotionPaused();
  const reducedMotion = useRpgReducedMotion();
  const motionDisabled = motionPaused || reducedMotion;
  const { t } = useTranslations();

  // >3 cards (Activity): horizontal track across mobile (1), tablet (2), and desktop (3).
  // <=3 cards (Certification): horizontal track on mobile (1) only; static grid on tablet/desktop.
  const hasDesktopOverflow = entries.length > 3;
  const hasHorizontalLayout = entries.length > 1;

  const activeIndex = entries.findIndex((entry) => entry.id === activeId);
  const activeEntry = activeIndex >= 0 ? entries[activeIndex] : null;
  const activeTheme =
    cardAccentThemes[(activeIndex >= 0 ? activeIndex : 0) % cardAccentThemes.length];

  const applyTrackFrame = useCallback((x: number) => {
    const track = trackRef.current;
    const bar = progressBarRef.current;
    const m = metricsRef.current;
    if (track) {
      track.style.transform = `translate3d(${-x.toFixed(2)}px, 0px, 0px)`;
      notifyRpgTargetTransform(track);
    }
    if (bar) {
      const ratio =
        m.maxScrollX > 0 ? Math.min(1, Math.max(0, x / m.maxScrollX)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  }, []);

  const computeTargetX = useCallback(() => {
    const runway = runwayRef.current;
    const m = metricsRef.current;
    if (!runway || !m.stickyActive || m.scrollableDistance <= 0) {
      return 0;
    }

    const runwayRect = runway.getBoundingClientRect();
    const progress = Math.min(
      1,
      Math.max(0, (m.stickyTop - runwayRect.top) / m.scrollableDistance),
    );
    return progress * m.maxScrollX;
  }, []);

  const syncNativeScrollProgress = useCallback(() => {
    const viewport = viewportRef.current;
    const bar = progressBarRef.current;
    if (!viewport || !bar) return;

    const maxNativeScroll = viewport.scrollWidth - viewport.clientWidth;
    const ratio =
      maxNativeScroll > 0
        ? Math.min(1, Math.max(0, viewport.scrollLeft / maxNativeScroll))
        : 0;
    bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }, []);

  useEffect(() => {
    const runway = runwayRef.current;
    const sticky = stickyRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!runway || !sticky || !viewport || !track) return;

    let rafId = 0;
    let progressRafId = 0;
    let lastFrameTime = 0;
    activeCatalogInstances += 1;

    const stopRaf = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (progressRafId !== 0) {
        window.cancelAnimationFrame(progressRafId);
        progressRafId = 0;
      }
      lastFrameTime = 0;
    };

    const resetRunway = (allowRefresh: boolean) => {
      stopRaf();
      const m = metricsRef.current;
      const hadRunwayHeight = m.runwayHeight > 0;
      const hadTail = m.tailPx > 0;
      m.stickyActive = false;
      m.maxScrollX = 0;
      m.scrollableDistance = 0;
      m.runwayHeight = 0;
      m.tailPx = 0;
      m.currentX = 0;
      m.targetX = 0;
      if (runway.style.height) runway.style.height = "";
      if (runway.style.marginBottom) runway.style.marginBottom = "";
      if (sticky.style.top) sticky.style.top = "";
      if (track.style.transform) track.style.transform = "";
      if (viewport.scrollLeft <= 0) {
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = "scaleX(0)";
        }
      } else {
        progressRafId = window.requestAnimationFrame(() => {
          progressRafId = 0;
          syncNativeScrollProgress();
        });
      }
      setStickyActive((prev) => (prev ? false : prev));
      if ((hadRunwayHeight || hadTail) && allowRefresh) {
        scheduleCoalescedScrollTriggerRefresh();
      }
    };

    const stepAnimation = (now: number) => {
      rafId = 0;
      const m = metricsRef.current;
      if (!m.stickyActive) {
        lastFrameTime = 0;
        return;
      }

      const dt =
        lastFrameTime > 0
          ? Math.min(0.05, (now - lastFrameTime) / 1000)
          : 1 / 60;
      lastFrameTime = now;

      const diff = m.targetX - m.currentX;
      if (Math.abs(diff) <= 0.25) {
        m.currentX = m.targetX;
        applyTrackFrame(m.currentX);
        lastFrameTime = 0;
        return;
      }

      // Frame-rate-independent exponential smoothing for silky wheel & touch glide.
      const alpha = 1 - Math.exp(-14 * dt);
      m.currentX += diff * alpha;
      applyTrackFrame(m.currentX);
      rafId = window.requestAnimationFrame(stepAnimation);
    };

    const measureAndSync = () => {
      if (motionDisabled || !hasHorizontalLayout) {
        if (motionDisabled) {
          cancelCoalescedScrollTriggerRefresh();
        }
        resetRunway(!motionDisabled);
        return;
      }

      const maxScrollX = Math.max(0, track.scrollWidth - track.clientWidth);
      if (maxScrollX <= 4) {
        resetRunway(true);
        return;
      }

      const headerHeight =
        document.querySelector("header")?.getBoundingClientRect().height ?? 70;
      const stickyHeight = sticky.offsetHeight;

      // Avoid trapping users when a short viewport (e.g. mobile landscape) cannot fit the pinned frame.
      if (window.innerHeight < stickyHeight + headerHeight + 8) {
        resetRunway(true);
        return;
      }

      // On mobile, match the balanced section-space breathing room (~64px on tall phones, scaled on shorter ones).
      const availableBelowHeader =
        window.innerHeight - headerHeight - stickyHeight;
      const stickyGap =
        window.innerWidth >= 768
          ? 20
          : Math.round(Math.min(64, Math.max(12, availableBelowHeader * 0.22)));
      const stickyTop = Math.round(headerHeight + stickyGap);
      if (metricsRef.current.stickyTop !== stickyTop || !sticky.style.top) {
        sticky.style.top = `${stickyTop}px`;
      }

      const travelScale =
        window.innerWidth >= 1024 ? 1.6 : window.innerWidth >= 768 ? 1.25 : 1.05;
      const travelPx = Math.ceil(maxScrollX * travelScale);
      const nextRunwayHeight = stickyHeight + travelPx;
      const prevRunwayHeight = metricsRef.current.runwayHeight;

      let nextTailPx = 0;
      if (syncStickyBackdrop) {
        const sectionContainer = runway.parentElement;
        const containerPaddingBottom = sectionContainer
          ? parseFloat(window.getComputedStyle(sectionContainer).paddingBottom) ||
            0
          : 0;
        nextTailPx = Math.max(
          0,
          Math.ceil(
            window.innerHeight -
              stickyTop -
              stickyHeight -
              containerPaddingBottom,
          ),
        );
      }
      const prevTailPx = metricsRef.current.tailPx;

      metricsRef.current.stickyActive = true;
      metricsRef.current.maxScrollX = maxScrollX;
      metricsRef.current.scrollableDistance = travelPx;
      metricsRef.current.stickyTop = stickyTop;
      metricsRef.current.runwayHeight = nextRunwayHeight;
      metricsRef.current.tailPx = nextTailPx;

      if (
        Math.abs(prevRunwayHeight - nextRunwayHeight) > 2 ||
        Math.abs(prevTailPx - nextTailPx) > 2
      ) {
        runway.style.height = `${nextRunwayHeight}px`;
        runway.style.marginBottom = nextTailPx > 0 ? `${nextTailPx}px` : "";
        scheduleCoalescedScrollTriggerRefresh();
      }

      if (viewport.scrollLeft !== 0) {
        viewport.scrollLeft = 0;
      }

      setStickyActive((prev) => (prev ? prev : true));

      const nextTargetX = computeTargetX();
      stopRaf();
      metricsRef.current.targetX = nextTargetX;
      metricsRef.current.currentX = nextTargetX;
      applyTrackFrame(nextTargetX);
    };

    const onScroll = () => {
      const m = metricsRef.current;
      if (!m.stickyActive) return;
      m.targetX = computeTargetX();
      if (rafId === 0) {
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(stepAnimation);
      }
    };

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(measureAndSync);
      resizeObserver.observe(sticky);
      resizeObserver.observe(track);
      resizeObserver.observe(viewport);
    }

    measureAndSync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measureAndSync, { passive: true });

    return () => {
      stopRaf();
      activeCatalogInstances = Math.max(0, activeCatalogInstances - 1);
      if (activeCatalogInstances === 0) {
        hasCompletedInitialRefresh = false;
        cancelCoalescedScrollTriggerRefresh();
      }
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measureAndSync);
      runway.style.height = "";
      runway.style.marginBottom = "";
      sticky.style.top = "";
      track.style.transform = "";
    };
  }, [
    entries,
    motionDisabled,
    hasHorizontalLayout,
    syncStickyBackdrop,
    applyTrackFrame,
    computeTargetX,
    syncNativeScrollProgress,
  ]);

  function handleViewportFocusCapture(event: FocusEvent<HTMLDivElement>) {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const runway = runwayRef.current;
    if (!viewport || !track || !runway) return;

    const m = metricsRef.current;
    if (!m.stickyActive || m.maxScrollX <= 0) return;

    if (viewport.scrollLeft !== 0) {
      viewport.scrollLeft = 0;
    }

    const target = event.target as HTMLElement | null;
    const cardEl = target?.closest<HTMLElement>("[data-scrub-item]");
    if (!cardEl) return;

    const cardLeft = cardEl.offsetLeft;
    const cardRight = cardLeft + cardEl.offsetWidth;
    const viewWidth = track.clientWidth;
    const curX = m.targetX;

    let desiredX = curX;
    if (cardLeft < curX) {
      desiredX = cardLeft;
    } else if (cardRight > curX + viewWidth) {
      desiredX = cardRight - viewWidth;
    }
    desiredX = Math.min(m.maxScrollX, Math.max(0, desiredX));

    if (Math.abs(desiredX - curX) < 1) return;

    const runwayDocTop = runway.getBoundingClientRect().top + window.scrollY;
    const scrollOffset =
      m.maxScrollX > 0 ? (desiredX / m.maxScrollX) * m.scrollableDistance : 0;
    const targetScrollY = runwayDocTop - m.stickyTop + scrollOffset;
    window.scrollTo({ top: targetScrollY, behavior: "auto" });
  }

  function handleViewportScroll() {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (metricsRef.current.stickyActive) {
      if (viewport.scrollLeft !== 0) {
        viewport.scrollLeft = 0;
      }
      return;
    }
    syncNativeScrollProgress();
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!activeId) {
      if (dialog.open) dialog.close();
      return;
    }

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [activeId]);

  function openEntry(id: string, event: MouseEvent<HTMLButtonElement>) {
    triggerRef.current = event.currentTarget;
    setActiveId(id);
  }

  function closeEntry() {
    dialogRef.current?.close();
  }

  function handleDialogClose() {
    setActiveId(null);
    triggerRef.current?.focus();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      closeEntry();
    }
  }

  const transitionClass = motionPaused
    ? "transition-none"
    : "transition-colors duration-120";
  const dialogBorderClass =
    accentTone === "lavender" ? "border-lavender" : "border-turquoise";

  const trackLayoutClass = hasDesktopOverflow
    ? "flex items-stretch gap-gutter-md lg:gap-gutter-lg"
    : hasHorizontalLayout
      ? "flex items-stretch gap-gutter-md md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-gutter-md lg:gap-gutter-lg"
      : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch";

  const cardWidthClass = hasDesktopOverflow
    ? "w-full shrink-0 md:w-[calc((100%-var(--spacing-gutter-md))/2)] lg:w-[calc((100%-2*var(--spacing-gutter-lg))/3)]"
    : hasHorizontalLayout
      ? "w-full shrink-0 md:w-auto"
      : "";

  const scrollbarAccentClass =
    accentTone === "lavender"
      ? "[&::-webkit-scrollbar-thumb]:bg-lavender/55"
      : "[&::-webkit-scrollbar-thumb]:bg-turquoise/55";

  const viewportScrollClass =
    !stickyActive && hasHorizontalLayout
      ? `${hasDesktopOverflow ? "overflow-x-auto snap-x snap-mandatory" : "overflow-x-auto snap-x snap-mandatory md:overflow-visible md:snap-none"} [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full ${scrollbarAccentClass}`
      : "overflow-hidden";

  return (
    <>
      <div ref={runwayRef} className="relative">
        <div
          ref={stickyRef}
          className={stickyActive ? "sticky" : "relative"}
        >
          {topContent}

          <div
            ref={viewportRef}
            onFocusCapture={handleViewportFocusCapture}
            onScroll={handleViewportScroll}
            className={`-mx-3.5 px-3.5 -my-3 py-3 ${viewportScrollClass}`}
          >
            <div
              ref={trackRef}
              data-scrub-group
              data-scrub-preset={scrubPreset}
              className={`relative ${trackLayoutClass} ${stickyActive ? "will-change-transform" : ""}`}
            >
              {entries.map((entry, idx) => {
                const theme = cardAccentThemes[idx % cardAccentThemes.length];
                const hasDetails =
                  Boolean(entry.details && entry.details.length > 0) ||
                  Boolean(entry.note);

                const cardContent = (
                  <div className="p-4 flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-xs border font-label text-[11px] uppercase ${theme.badgeBg}`}
                      >
                        {entry.category}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                        {entry.period}
                      </span>
                    </div>

                    <h3
                      className={`font-headline text-headline-lg font-semibold tracking-normal leading-[1.32] text-warm-cream ${
                        hasDetails ? "group-hover:text-pixel-yellow" : ""
                      } ${transitionClass}`}
                    >
                      <RpgSplitReveal>{entry.title}</RpgSplitReveal>
                    </h3>

                    <p className={`font-label text-label-sm ${theme.accentText}`}>
                      {entry.organization}
                    </p>

                    <p className="font-body text-body-sm text-on-surface-variant line-clamp-3">
                      <RpgBlurReveal>{entry.summary}</RpgBlurReveal>
                    </p>

                    {entry.note && (
                      <p className="font-label text-[11px] text-sunset-orange">
                        {entry.note}
                      </p>
                    )}
                  </div>
                );

                return (
                  <div
                    key={entry.id}
                    data-scrub-item
                    className={`flex flex-col ${cardWidthClass} ${!stickyActive && hasHorizontalLayout ? "snap-start" : ""}`}
                  >
                    <MilestoneCatalogCard
                      borderClass={theme.border}
                      accentText={theme.accentText}
                      hasDetails={hasDetails}
                      entry={entry}
                      transitionClass={transitionClass}
                      inspectCardAria={t.milestones.inspectCardAria(
                        entry.title,
                        entry.organization,
                      )}
                      inspectDetailsLabel={t.common.inspectDetails}
                      openLinkAria={t.milestones.openLinkAria(
                        entry.linkLabel ?? t.common.inspectDetails,
                        entry.title,
                      )}
                      cardContent={cardContent}
                      onOpen={(event) => openEntry(entry.id, event)}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {hasHorizontalLayout && (
            <div
              aria-hidden="true"
              className={`mt-4 flex items-center ${hasDesktopOverflow ? "" : "md:hidden"}`}
            >
              <div className="quest-progress-track h-2 w-full rounded-xs border overflow-hidden">
                <div
                  ref={progressBarRef}
                  style={{ transform: "scaleX(0)" }}
                  className={`h-full w-full origin-left ${
                    accentTone === "lavender" ? "bg-lavender" : "bg-turquoise"
                  } will-change-transform`}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        onClose={handleDialogClose}
        onClick={handleBackdropClick}
        aria-labelledby="milestone-dialog-title"
        className={`m-auto w-[calc(100%-1.5rem)] max-w-xl rounded bg-deep-blue border-2 ${dialogBorderClass} text-warm-cream rpg-shadow-lg p-0 backdrop:bg-midnight-navy/80`}
      >
        {activeEntry && (
          <div className="flex max-h-[85dvh] flex-col gap-5 overflow-y-auto p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
              <div className="flex flex-col gap-1">
                <p
                  className={`font-label text-label-sm uppercase ${activeTheme.accentText}`}
                >
                  {dialogTitlePrefix} {activeEntry.index} {"//"}{" "}
                  {activeEntry.category}
                </p>
                <h3
                  id="milestone-dialog-title"
                  className="font-headline text-display-md font-bold tracking-[-0.01em] leading-[1.25] text-warm-cream"
                >
                  {activeEntry.title}
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {activeEntry.organization} · {activeEntry.period}
                </p>
              </div>

              <button
                type="button"
                onClick={closeEntry}
                aria-label={t.milestones.closeModalAria}
                className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-sm border-2 border-outline-variant bg-midnight-navy font-label text-label-md text-warm-cream hover:border-coral-red hover:text-coral-red cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
              >
                ✕
              </button>
            </div>

            {(activeEntry.credentialId || activeEntry.expiresAt) && (
              <dl className="grid grid-cols-1 gap-3 border-b border-outline-variant pb-4 sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="font-label text-label-sm uppercase text-turquoise">
                    {t.milestones.issuerLabel}
                  </dt>
                  <dd className="font-body text-body-sm text-warm-cream">
                    {activeEntry.organization}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="font-label text-label-sm uppercase text-turquoise">
                    {t.milestones.issuedLabel}
                  </dt>
                  <dd className="font-body text-body-sm text-warm-cream">
                    {activeEntry.period}
                    {activeEntry.expiresAt
                      ? ` · ${t.milestones.expiresPrefix} ${activeEntry.expiresAt}`
                      : ""}
                  </dd>
                </div>
                {activeEntry.credentialId && (
                  <div className="flex flex-col gap-0.5 sm:col-span-2">
                    <dt className="font-label text-label-sm uppercase text-turquoise">
                      {t.milestones.credentialIdLabel}
                    </dt>
                    <dd className="font-label text-label-sm text-pixel-yellow break-all">
                      {activeEntry.credentialId}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            <div className="flex flex-col gap-2">
              <h4 className="font-display text-label-sm font-semibold tracking-[0.04em] uppercase text-sunset-orange">
                {t.milestones.summaryLabel}
              </h4>
              <p className="font-body text-body-md text-on-surface-variant">
                {activeEntry.summary}
              </p>
            </div>

            {activeEntry.skills && activeEntry.skills.length > 0 && (
              <div className="flex flex-col gap-2">
                <h4 className="font-display text-label-sm font-semibold tracking-[0.04em] uppercase text-sunset-orange">
                  {t.milestones.skillsLabel}
                </h4>
                <ul className="flex flex-wrap gap-2">
                  {activeEntry.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-xs border border-sky-blue/50 bg-midnight-navy px-2.5 py-1 font-label text-label-sm text-sky-blue"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeEntry.details && activeEntry.details.length > 0 && (
              <div className="flex flex-col gap-3">
                <h4 className="font-display text-label-sm font-semibold tracking-[0.04em] uppercase text-sunset-orange">
                  {t.milestones.verifiedDetailsLabel}
                </h4>
                <ul className="flex flex-col gap-2">
                  {activeEntry.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex items-start gap-2.5 rounded-xs border border-outline-variant bg-midnight-navy/70 px-3 py-2 font-body text-body-sm text-warm-cream"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 size-1.5 shrink-0 bg-turquoise"
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeEntry.note && (
              <p className="rounded-xs border border-sunset-orange/60 bg-midnight-navy/70 px-3 py-2 font-label text-label-sm text-sunset-orange">
                {activeEntry.note}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant pt-4">
              {activeEntry.linkUrl ? (
                <a
                  href={activeEntry.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-11 items-center gap-2 rounded-sm bg-pixel-yellow px-4 py-2 font-label text-label-md font-semibold text-midnight-navy border-2 border-warm-cream rpg-shadow rpg-btn-press hover:bg-sunset-orange ${transitionClass}`}
                >
                  <span>{activeEntry.linkLabel ?? "View Link"}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={closeEntry}
                className={`inline-flex min-h-11 items-center rounded-sm border-2 border-outline-variant bg-midnight-navy px-4 py-2 font-label text-label-md text-warm-cream hover:border-pixel-yellow cursor-pointer ${transitionClass}`}
              >
                {t.common.close}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
