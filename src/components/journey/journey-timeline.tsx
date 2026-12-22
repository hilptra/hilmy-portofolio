"use client";

import { useEffect, useRef, useState } from "react";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";
import type { JourneyEntry, JourneyType } from "@/data/journey";

interface JourneyTimelineProps {
  entries: readonly JourneyEntry[];
}

const questTheme: Record<
  JourneyType,
  {
    cardBorder: string;
    marker: string;
    badgeBg: string;
    badgeLabel: string;
    orgText: string;
    tagBorder: string;
  }
> = {
  Experience: {
    cardBorder: "border-meadow-green",
    marker: "bg-meadow-green",
    badgeBg: "bg-meadow-green text-midnight-navy",
    badgeLabel: "ACTIVE QUEST",
    orgText: "text-on-surface-variant",
    tagBorder: "border-meadow-green/60 text-meadow-green",
  },
  Education: {
    cardBorder: "border-sunset-orange",
    marker: "bg-sunset-orange",
    badgeBg: "bg-pixel-yellow text-midnight-navy",
    badgeLabel: "MAIN CAMPAIGN",
    orgText: "text-sky-blue",
    tagBorder: "border-sunset-orange/60 text-sunset-orange",
  },
  Exploration: {
    cardBorder: "border-turquoise",
    marker: "bg-turquoise",
    badgeBg: "bg-turquoise text-midnight-navy",
    badgeLabel: "SIDE QUEST",
    orgText: "text-lavender",
    tagBorder: "border-lavender/60 text-lavender",
  },
};

const TRIGGER_VIEWPORT_RATIO = 0.6;

export function JourneyTimeline({ entries }: JourneyTimelineProps) {
  const [selectedId, setSelectedId] = useState<string>(entries[0]?.id ?? "");
  const timelineRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const motionPaused = useGlobalMotionPaused();

  useEffect(() => {
    const timeline = timelineRef.current;
    const line = lineRef.current;
    if (!timeline || !line) return;

    const mq = window.matchMedia(MOTION_ALLOWED_QUERY);
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;

      if (motionPaused || !mq.matches) {
        line.style.transform = "scaleY(1)";
        return;
      }

      const rect = timeline.getBoundingClientRect();
      const total = rect.height;
      if (total <= 0) {
        line.style.transform = "scaleY(0)";
        return;
      }

      const triggerY = window.innerHeight * TRIGGER_VIEWPORT_RATIO;
      const raw = (triggerY - rect.top) / total;
      const progress = Math.min(1, Math.max(0, raw));
      line.style.transform = `scaleY(${progress.toFixed(4)})`;
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    scheduleUpdate();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    mq.addEventListener("change", scheduleUpdate);

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(timeline);
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      mq.removeEventListener("change", scheduleUpdate);
    };
  }, [motionPaused]);

  return (
    <div
      ref={timelineRef}
      data-reveal-group
      className="relative pl-gutter-lg border-l-4 border-outline-variant flex flex-col gap-gutter-lg"
    >
      <div
        ref={lineRef}
        id="quest-timeline-line"
        aria-hidden="true"
        style={{ transform: "scaleY(0)" }}
        className="pointer-events-none absolute -left-[4px] top-0 bottom-0 w-1 bg-turquoise origin-top"
      />

      {entries.map((entry) => {
        const theme = questTheme[entry.type];
        const isExpanded = selectedId === entry.id;

        return (
          <article
            key={entry.id}
            data-reveal-item
            className={`relative rounded bg-deep-blue border-2 ${theme.cardBorder} rpg-shadow p-5 sm:p-gutter-lg flex flex-col gap-gutter-md`}
          >
            <span
              aria-hidden="true"
              className={`absolute -left-[32px] top-6 w-4 h-4 rounded-xs ${theme.marker} border-2 border-warm-cream`}
            />

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span
                  className={`px-2.5 py-0.5 rounded-xs font-label text-label-sm ${theme.badgeBg}`}
                >
                  {theme.badgeLabel}
                </span>
                <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                  {entry.period ?? entry.status}
                </span>
              </div>

              <span className={`font-label text-label-sm ${theme.orgText}`}>
                {entry.organization}
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-headline text-headline-lg font-semibold text-warm-cream">
                {entry.title}
              </h3>
              <p className="font-body text-body-md text-on-surface-variant max-w-prose text-pretty">
                {entry.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex flex-wrap gap-gutter-sm">
                <span
                  className={`px-2.5 py-1 rounded-xs bg-dark-teal border font-label text-label-sm ${theme.tagBorder}`}
                >
                  {entry.type}
                </span>
                <span className="px-2.5 py-1 rounded-xs bg-dark-teal border border-sky-blue/60 font-label text-label-sm text-sky-blue">
                  {entry.status}
                </span>
              </div>

              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() =>
                  setSelectedId((prev) => (prev === entry.id ? "" : entry.id))
                }
                className="inline-flex min-h-11 items-center gap-1.5 px-3 py-1 rounded-sm bg-midnight-navy text-warm-cream border border-outline-variant hover:border-pixel-yellow font-label text-label-sm transition-colors duration-120 cursor-pointer"
              >
                <span>{isExpanded ? "Hide Log" : "Inspect Log"}</span>
                <span aria-hidden="true">{isExpanded ? "−" : "+"}</span>
              </button>
            </div>

            {isExpanded && (
              <ul className="border-t border-outline-variant pt-gutter-sm flex flex-col gap-2">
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
      })}
    </div>
  );
}
