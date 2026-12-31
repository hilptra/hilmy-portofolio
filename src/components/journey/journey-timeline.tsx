"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRpgTilt } from "@/components/rpg/motion/use-rpg-tilt";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import {
  MOTION_ALLOWED_QUERY,
  MOTION_EASE,
} from "@/lib/motion/motion-config";
import { useRpgReducedMotion } from "@/lib/rpg/reduced-motion";
import type { JourneyEntry, JourneyType } from "@/data/journey";
import { RpgSplitReveal } from "@/components/rpg/typography/rpg-split-reveal";
import { RpgBlurReveal } from "@/components/rpg/typography/rpg-blur-reveal";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function clearTimelineCardStyles(cards: Iterable<HTMLElement>) {
  for (const card of cards) {
    if (card.style.opacity) card.style.removeProperty("opacity");
    if (card.style.transform) card.style.removeProperty("transform");
    if (card.style.willChange) card.style.removeProperty("will-change");
  }
}

interface JourneyTimelineProps {
  entries: readonly JourneyEntry[];
}

const questTheme: Record<
  JourneyType,
  {
    cardBorder: string;
    badgeBg: string;
    badgeLabel: string;
    orgText: string;
    tagBorder: string;
    connectorBg: string;
  }
> = {
  Experience: {
    cardBorder: "border-meadow-green/80 hover:border-meadow-green",
    badgeBg: "bg-meadow-green text-midnight-navy",
    badgeLabel: "ACTIVE QUEST",
    orgText: "text-on-surface-variant",
    tagBorder: "border-meadow-green/60 text-meadow-green",
    connectorBg: "bg-meadow-green/70",
  },
  Education: {
    cardBorder: "border-sunset-orange/80 hover:border-sunset-orange",
    badgeBg: "bg-pixel-yellow text-midnight-navy",
    badgeLabel: "MAIN CAMPAIGN",
    orgText: "text-sky-blue",
    tagBorder: "border-sunset-orange/60 text-sunset-orange",
    connectorBg: "bg-sunset-orange/70",
  },
  Exploration: {
    cardBorder: "border-turquoise/80 hover:border-turquoise",
    badgeBg: "bg-turquoise text-midnight-navy",
    badgeLabel: "SIDE QUEST",
    orgText: "text-lavender",
    tagBorder: "border-lavender/60 text-lavender",
    connectorBg: "bg-turquoise/70",
  },
};

const QUEST_RAIL_START = "top 68%";
const QUEST_RAIL_END = "bottom 68%";
const QUEST_REVEAL_START = "top 85%";
const QUEST_REVEAL_DURATION = 0.55;

function JourneyQuestCard({
  entry,
  theme,
  isExpanded,
  transitionClass,
  inspectLabel,
  hideLabel,
  onToggle,
}: {
  entry: JourneyEntry;
  theme: (typeof questTheme)[JourneyType];
  isExpanded: boolean;
  transitionClass: string;
  inspectLabel: string;
  hideLabel: string;
  onToggle: () => void;
}) {
  const cardRef = useRef<HTMLElement>(null);

  useRpgTilt(cardRef, {
    maxTilt: 3.2,
    perspective: 1000,
    hoverScale: 1.006,
    smoothing: 0.15,
  });

  return (
    <article
      ref={cardRef}
      data-pixel-frame
      className={`w-full rounded bg-deep-blue border-2 ${theme.cardBorder} rpg-shadow rpg-tilt-card p-4 sm:p-5 flex flex-col gap-3 ${transitionClass}`}
    >
      <span aria-hidden="true" className="rpg-tilt-highlight" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-label text-label-sm text-pixel-yellow">
            #{entry.index}
          </span>
          <span
            className={`px-2 py-0.5 rounded-xs font-label text-[11px] font-semibold ${
              entry.featured
                ? theme.badgeBg
                : "bg-deep-blue border border-turquoise/70 text-turquoise"
            }`}
          >
            {entry.status}
          </span>
        </div>

        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
          {entry.period ?? entry.status}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <span className={`font-label text-label-sm ${theme.orgText}`}>
          {entry.organization}
        </span>
        <h3 className="font-headline text-headline-lg font-semibold tracking-normal leading-[1.32] text-warm-cream">
          <RpgSplitReveal>{entry.title}</RpgSplitReveal>
        </h3>
        <p className="font-body text-body-sm sm:text-body-md text-on-surface-variant text-pretty">
          <RpgBlurReveal>{entry.description}</RpgBlurReveal>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-outline-variant/70">
        <div className="flex flex-wrap gap-1.5">
          <span
            className={`px-2 py-0.5 rounded-xs bg-dark-teal border font-label text-[11px] ${theme.tagBorder}`}
          >
            {entry.type}
          </span>
          <span className="px-2 py-0.5 rounded-xs bg-dark-teal border border-sky-blue/60 font-label text-[11px] text-sky-blue">
            {entry.status}
          </span>
        </div>

        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={onToggle}
          className={`inline-flex min-h-11 items-center gap-1.5 px-3 py-1 rounded-sm bg-midnight-navy text-warm-cream border border-outline-variant hover:border-pixel-yellow active:translate-y-px font-label text-label-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
        >
          <span>{isExpanded ? hideLabel : inspectLabel}</span>
          <span aria-hidden="true">{isExpanded ? "−" : "+"}</span>
        </button>
      </div>

      {isExpanded && (
        <ul className="border-t border-outline-variant pt-2.5 flex flex-col gap-1.5">
          {entry.details.map((detail) => (
            <li
              key={detail}
              className="flex items-start gap-2 font-body text-body-sm text-on-surface-variant"
            >
              <span
                aria-hidden="true"
                className="mt-2 w-1.5 h-1.5 shrink-0 bg-turquoise"
              />
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export function JourneyTimeline({ entries }: JourneyTimelineProps) {
  const [selectedId, setSelectedId] = useState<string>(entries[0]?.id ?? "");
  const timelineRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const motionPaused = useGlobalMotionPaused();
  const reducedMotion = useRpgReducedMotion();
  const motionDisabled = motionPaused || reducedMotion;
  const mmRef = useRef<gsap.MatchMedia | null>(null);
  const trackedCardsRef = useRef<HTMLElement[]>([]);
  const railRefreshRafRef = useRef<number>(0);
  const prevSelectedIdRef = useRef<string>(selectedId);
  const { t } = useTranslations();

  // Reserve full GSAP context revert for unmount/Strict Mode only so Motion Off
  // toggles do not run synchronous revert + getComputedStyle across cards.
  useIsomorphicLayoutEffect(() => {
    return () => {
      if (railRefreshRafRef.current !== 0) {
        window.cancelAnimationFrame(railRefreshRafRef.current);
        railRefreshRafRef.current = 0;
      }
      mmRef.current?.revert();
      mmRef.current = null;
      trackedCardsRef.current = [];
    };
  }, []);

  // Re-sync ScrollTrigger rail geometry only when accordion state actually changes
  useEffect(() => {
    if (prevSelectedIdRef.current === selectedId) return;
    prevSelectedIdRef.current = selectedId;
    if (motionDisabled) return;
    if (typeof window === "undefined" || railRefreshRafRef.current !== 0) return;
    railRefreshRafRef.current = window.requestAnimationFrame(() => {
      railRefreshRafRef.current = 0;
      ScrollTrigger.refresh();
    });
  }, [selectedId, motionDisabled]);

  useIsomorphicLayoutEffect(() => {
    const timeline = timelineRef.current;
    const line = lineRef.current;
    if (!timeline) return;

    const setAllNodesCompleted = () => {
      for (const node of nodeRefs.current) {
        if (node && node.dataset.state !== "completed") {
          node.dataset.state = "completed";
        }
      }
    };

    if (motionDisabled) {
      if (mmRef.current) {
        mmRef.current.kill();
        mmRef.current = null;
      }
      if (trackedCardsRef.current.length > 0) {
        clearTimelineCardStyles(trackedCardsRef.current);
        trackedCardsRef.current = [];
      }
      if (line) {
        line.style.transform = "scaleY(1)";
      }
      setAllNodesCompleted();
      return;
    }

    if (mmRef.current) {
      mmRef.current.kill();
      mmRef.current = null;
    }

    const mm = gsap.matchMedia(timeline);
    mmRef.current = mm;

    const registerCardReveals = (isDesktop: boolean) => {
      const tracked: HTMLElement[] = [];
      trackedCardsRef.current = tracked;

      // Each quest <article> gets its own independent ScrollTrigger & tween,
      // revealing only when that specific card approaches the viewport.
      cardRefs.current.forEach((card, idx) => {
        if (!card || card.dataset.questRevealed === "true") return;
        tracked.push(card);

        gsap.fromTo(
          card,
          {
            x: isDesktop ? (idx % 2 === 0 ? -20 : 20) : 0,
            y: 22,
            opacity: 0,
          },
          {
            x: 0,
            y: 0,
            opacity: 1,
            duration: QUEST_REVEAL_DURATION,
            ease: MOTION_EASE.editorial,
            force3D: true,
            clearProps: "transform,opacity,willChange",
            onStart: () => {
              card.style.willChange = "transform, opacity";
            },
            onComplete: () => {
              card.dataset.questRevealed = "true";
            },
            scrollTrigger: {
              trigger: card,
              start: QUEST_REVEAL_START,
              once: true,
            },
          },
        );
      });
    };

    const registerProgressRail = () => {
      if (!line) return;
      const thresholds: number[] = [];

      const computeThresholds = () => {
        const tlRect = timeline.getBoundingClientRect();
        const total = tlRect.height;
        thresholds.length = 0;
        for (let i = 0; i < entries.length; i++) {
          const node = nodeRefs.current[i];
          if (!node || total <= 0) {
            thresholds.push((i + 0.5) / Math.max(1, entries.length));
            continue;
          }
          const nodeRect = node.getBoundingClientRect();
          const ratio =
            (nodeRect.top + nodeRect.height / 2 - tlRect.top) / total;
          thresholds.push(Math.min(0.98, Math.max(0.01, ratio)));
        }
      };

      const syncNodesByProgress = (progress: number) => {
        let lastPassedIdx = -1;
        for (let i = 0; i < thresholds.length; i++) {
          if (progress >= thresholds[i]) {
            lastPassedIdx = i;
          }
        }

        for (let i = 0; i < entries.length; i++) {
          const node = nodeRefs.current[i];
          if (!node) continue;
          const nextState =
            progress >= 0.995 || i < lastPassedIdx
              ? "completed"
              : i === lastPassedIdx
                ? "active"
                : "upcoming";
          if (node.dataset.state !== nextState) {
            node.dataset.state = nextState;
          }
        }
      };

      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: timeline,
            start: QUEST_RAIL_START,
            end: QUEST_RAIL_END,
            scrub: 0.35,
            invalidateOnRefresh: true,
            onRefresh: (self) => {
              computeThresholds();
              syncNodesByProgress(self.progress);
            },
            onUpdate: (self) => {
              syncNodesByProgress(self.progress);
            },
          },
        },
      );
    };

    mm.add(`(min-width: 1024px) and ${MOTION_ALLOWED_QUERY}`, () => {
      registerCardReveals(true);
      registerProgressRail();
    });

    mm.add(`(max-width: 1023px) and ${MOTION_ALLOWED_QUERY}`, () => {
      registerCardReveals(false);
      registerProgressRail();
    });
  }, [entries.length, motionDisabled]);

  const transitionClass = motionPaused
    ? "transition-none"
    : "transition-colors duration-150";

  return (
    <div
      ref={timelineRef}
      className="relative flex flex-col gap-gutter-lg"
    >
      {/* Continuous Vertical Progress Rail (left on mobile, center on tablet/desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-3 md:left-1/2 md:-translate-x-1/2 top-0 bottom-0 w-1 rounded-xs bg-outline-variant/80"
      >
        <div
          ref={lineRef}
          id="quest-timeline-line"
          style={{ transform: "scaleY(0)" }}
          className="h-full w-full rounded-xs bg-turquoise origin-top"
        />
      </div>

      {entries.map((entry, idx) => {
        const theme = questTheme[entry.type];
        const isExpanded = selectedId === entry.id;
        const isLeft = idx % 2 === 0;

        return (
          <div
            key={entry.id}
            className="grid grid-cols-[28px_minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_48px_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_56px_minmax(0,1fr)] items-start gap-x-3 md:gap-x-0"
          >
            {/* Timeline Node & Horizontal Connector */}
            <div className="relative col-start-1 md:col-start-2 md:row-start-1 flex items-center justify-center pt-5">
              {/* Mobile horizontal connector (node -> right card) */}
              <span
                aria-hidden="true"
                className={`md:hidden absolute left-1/2 top-6.75 h-0.5 w-6 ${theme.connectorBg}`}
              />
              {/* Tablet/Desktop horizontal connector (node -> left or right card) */}
              <span
                aria-hidden="true"
                className={`hidden md:block absolute top-6.75 h-0.5 w-6 lg:w-7 ${theme.connectorBg} ${
                  isLeft ? "right-1/2" : "left-1/2"
                }`}
              />

              <span
                ref={(el) => {
                  nodeRefs.current[idx] = el;
                }}
                data-state="upcoming"
                aria-hidden="true"
                className={`group/node relative z-10 flex size-4 items-center justify-center rounded-xs border-2 ${
                  motionPaused
                    ? "transition-none"
                    : "transition-[transform,background-color,border-color,opacity,box-shadow] duration-150"
                } data-[state=upcoming]:scale-90 data-[state=upcoming]:opacity-75 data-[state=upcoming]:bg-deep-blue data-[state=upcoming]:border-outline-variant data-[state=active]:scale-125 data-[state=active]:opacity-100 data-[state=active]:bg-pixel-yellow data-[state=active]:border-warm-cream data-[state=active]:shadow-[0_0_0_3px_var(--glow-candy)] data-[state=completed]:scale-100 data-[state=completed]:opacity-100 data-[state=completed]:bg-turquoise data-[state=completed]:border-warm-cream`}
              >
                <span className="size-1.5 rounded-none bg-midnight-navy opacity-0 transition-opacity duration-120 group-data-[state=active]/node:opacity-100 group-data-[state=completed]/node:opacity-100" />
              </span>
            </div>

            {/* Compact Quest Card (alternating left/right on md+, right on mobile) */}
            <div
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className={`col-start-2 md:row-start-1 ${
                isLeft ? "md:col-start-1" : "md:col-start-3"
              } flex`}
            >
              <JourneyQuestCard
                entry={entry}
                theme={theme}
                isExpanded={isExpanded}
                transitionClass={transitionClass}
                inspectLabel={t.journey.inspectLog}
                hideLabel={t.journey.hideLog}
                onToggle={() =>
                  setSelectedId((prev) => (prev === entry.id ? "" : entry.id))
                }
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
