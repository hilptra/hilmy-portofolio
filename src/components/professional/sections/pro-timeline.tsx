"use client";

import { useEffect, useRef, useState } from "react";
import {
  ProMotionScope,
  scheduleProScrollRefresh,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";
import { ProScrambleText } from "@/components/professional/typography/pro-scramble-text";
import {
  getProfessionalEducation,
  getProfessionalExperience,
} from "@/data/professional/timeline";
import { getProfessionalUi } from "@/data/professional/ui";
import { useLocale } from "@/lib/i18n/locale-store";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/motion/gsap";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";

export function ProTimeline() {
  const locale = useLocale();
  const ui = getProfessionalUi(locale);
  const experiences = getProfessionalExperience(locale);
  const education = getProfessionalEducation(locale);
  const motionDisabled = useProMotionDisabled();

  const [expandedId, setExpandedId] = useState<string>(
    experiences[0]?.id ?? "",
  );

  const timelineWrapRef = useRef<HTMLDivElement>(null);
  const timelineFillRef = useRef<HTMLSpanElement>(null);
  const milestoneItemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const prevExpandedIdRef = useRef(expandedId);

  useEffect(() => {
    if (prevExpandedIdRef.current === expandedId) return;
    prevExpandedIdRef.current = expandedId;

    if (motionDisabled) return;

    const container = timelineWrapRef.current;
    let cancelRefresh: (() => void) | null = null;
    let settled = false;

    const triggerCoalescedRefresh = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(fallbackTimer);
      container?.removeEventListener("transitionend", onTransitionEnd);
      cancelRefresh = scheduleProScrollRefresh();
    };

    const onTransitionEnd = (event: TransitionEvent) => {
      if (event.propertyName === "grid-template-rows") {
        triggerCoalescedRefresh();
      }
    };

    container?.addEventListener("transitionend", onTransitionEnd);
    const fallbackTimer = window.setTimeout(triggerCoalescedRefresh, 280);

    return () => {
      settled = true;
      window.clearTimeout(fallbackTimer);
      container?.removeEventListener("transitionend", onTransitionEnd);
      cancelRefresh?.();
    };
  }, [expandedId, motionDisabled]);

  // Progressive vertical timeline rail synced with scroll (zero React re-renders per frame)
  useGSAP(
    () => {
      const container = timelineWrapRef.current;
      const fill = timelineFillRef.current;
      if (!container || !fill) return;

      const items = milestoneItemRefs.current.filter(
        (el): el is HTMLLIElement => el !== null,
      );

      const resetStaticStates = () => {
        fill.style.willChange = "";
        fill.style.transform = "scaleY(1)";
        items.forEach((item, idx) => {
          const isCurrent = experiences[idx]?.isCurrent;
          item.dataset.milestoneState = isCurrent ? "active" : "passed";
        });
      };

      if (motionDisabled) {
        resetStaticStates();
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(MOTION_ALLOWED_QUERY, () => {
        const updateMilestones = (progress: number) => {
          fill.style.transform = `scaleY(${progress.toFixed(4)})`;
          const total = Math.max(1, items.length);
          items.forEach((item, idx) => {
            const threshold = idx / total;
            const nextThreshold = (idx + 1) / total;
            let state: "upcoming" | "active" | "passed" = "upcoming";
            if (progress >= nextThreshold) {
              state = "passed";
            } else if (progress >= threshold || (idx === 0 && progress > 0.01)) {
              state = "active";
            }
            if (item.dataset.milestoneState !== state) {
              item.dataset.milestoneState = state;
            }
          });
        };

        const st = ScrollTrigger.create({
          trigger: container,
          start: "top 72%",
          end: "bottom 75%",
          scrub: 0.4,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            fill.style.willChange = self.isActive ? "transform" : "";
          },
          onUpdate: (self) => updateMilestones(self.progress),
        });

        updateMilestones(st.progress);
        fill.style.willChange = st.isActive ? "transform" : "";

        return () => {
          st.kill();
          resetStaticStates();
        };
      });

      return () => {
        mm.revert();
        resetStaticStates();
      };
    },
    {
      scope: timelineWrapRef,
      dependencies: [motionDisabled, experiences.length],
      revertOnUpdate: true,
    },
  );

  const transitionClass = motionDisabled
    ? "transition-none"
    : "transition-[color,background-color,border-color,opacity] duration-200 ease-out";

  const accordionTransitionClass = motionDisabled
    ? "transition-none"
    : "transition-[grid-template-rows,opacity] duration-250 ease-out";

  return (
    <section
      id="experience"
      aria-labelledby="pro-experience-title"
      className="border-b border-[var(--pro-hairline)] bg-[var(--pro-near-black)] text-[var(--pro-ivory)]"
    >
      <ProMotionScope>
        <div className="pro-container pro-section-pad flex flex-col gap-12 lg:gap-16">
          {/* Editorial Section Header */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <ProScrambleText
                id="timeline-eyebrow"
                text={`05 / ${ui.timeline.eyebrow}`}
                className="pro-kicker text-[var(--pro-signal)] inline-block tabular-nums"
              />
              <span
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pro-ivory-subtle)]"
                data-pro-blur
              >
                {ui.timeline.experienceHeading} & {ui.timeline.educationHeading}
              </span>
            </div>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <h2
                key={`timeline-title-${locale}`}
                id="pro-experience-title"
                data-pro-mask
                className="pro-display-section text-[var(--pro-ivory)]"
              >
                {ui.timeline.title}
              </h2>

              <p
                data-pro-blur
                className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)] max-w-md"
              >
                {ui.timeline.subtitle}
              </p>
            </div>

            <div
              data-pro-line
              aria-hidden="true"
              className="mt-2 h-px w-full bg-[var(--pro-hairline-strong)]"
            />
          </div>

          {/* Part A: Chronological Experience Index */}
          <div className="flex flex-col gap-5">
            <ProScrambleText
              id="timeline-experience-heading"
              as="h3"
              text={ui.timeline.experienceHeading}
              className="pro-kicker inline-block"
            />

            <div ref={timelineWrapRef} className="relative pl-5 sm:pl-7">
              {/* Vertical Chronological Scroll Rail */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-8 bottom-8 left-0 w-[2px] bg-[var(--pro-hairline)] overflow-hidden"
              >
                <span
                  ref={timelineFillRef}
                  style={{ transform: "scaleY(0)" }}
                  className="block h-full w-full origin-top bg-gradient-to-b from-[var(--pro-lime)] via-[var(--pro-signal)] to-[var(--pro-hairline-strong)]"
                />
              </div>

              <ol
                data-pro-stagger
                className="flex flex-col border-t border-[var(--pro-hairline)]"
              >
                {experiences.map((item, idx) => {
                  const isExpanded = expandedId === item.id;

                  return (
                    <li
                      key={item.id}
                      ref={(el) => {
                        milestoneItemRefs.current[idx] = el;
                      }}
                      data-milestone-state={item.isCurrent ? "active" : "upcoming"}
                      data-pro-stagger-item
                      className={`relative border-b border-[var(--pro-hairline)] py-7 sm:py-9 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10 items-start ${
                        item.isCurrent
                          ? "bg-[var(--pro-surface-1)]/35 px-4 sm:px-6"
                          : ""
                      }`}
                    >
                      {/* Timeline Node Indicator anchored directly onto the vertical rail */}
                      <span
                        aria-hidden="true"
                        className="pro-milestone-dot pointer-events-none absolute top-9 -left-[24px] sm:-left-[32px] size-2.5 border-2"
                      />
                    {/* Left Column: Index, Period & Current/Completed Status */}
                    <div className="lg:col-span-4 flex flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            item.isCurrent
                              ? "text-[var(--pro-lime)]"
                              : "text-[var(--pro-signal)]"
                          }`}
                        >
                          {item.index}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] ${
                            item.isCurrent
                              ? "text-[var(--pro-lime)] font-semibold"
                              : "text-[var(--pro-ivory-subtle)]"
                          }`}
                        >
                          {item.isCurrent && (
                            <span
                              aria-hidden="true"
                              className="size-1.5 bg-[var(--pro-lime)]"
                            />
                          )}
                          {item.status}
                        </span>
                      </div>

                      <time className="font-mono text-xs sm:text-sm text-[var(--pro-ivory-muted)] tabular-nums">
                        {item.period}
                      </time>
                    </div>

                    {/* Right Column: Role, Organization, Factual Description & Expandable Scope */}
                    <div className="lg:col-span-8 flex flex-col gap-4">
                      <div className="flex flex-col gap-1">
                        <h4
                          key={`${locale}-${item.id}`}
                          data-pro-mask
                          className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-[var(--pro-ivory)]"
                        >
                          {item.role}
                        </h4>
                        <p
                          className={`font-sans text-sm sm:text-base font-semibold ${
                            item.isCurrent
                              ? "text-[var(--pro-signal)]"
                              : "text-[var(--pro-ivory-muted)]"
                          }`}
                        >
                          {item.organization}
                        </p>
                      </div>

                      <p
                        data-pro-blur
                        className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)] max-w-2xl"
                      >
                        {item.summary}
                      </p>

                      {item.highlights.length > 0 && (
                        <div className="pt-1 flex flex-col gap-3">
                          <div>
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-controls={`timeline-details-${item.id}`}
                              onClick={() =>
                                setExpandedId((prev) =>
                                  prev === item.id ? "" : item.id,
                                )
                              }
                              className={`inline-flex min-h-11 lg:min-h-10 items-center gap-2 border border-[var(--pro-hairline-strong)] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--pro-ivory)] hover:border-[var(--pro-lime)] hover:text-[var(--pro-lime)] cursor-pointer ${transitionClass}`}
                            >
                              <span>
                                {isExpanded
                                  ? ui.timeline.hideDetails
                                  : ui.timeline.showDetails}
                              </span>
                              <span aria-hidden="true">
                                {isExpanded ? "−" : "+"}
                              </span>
                            </button>
                          </div>

                          <div
                            id={`timeline-details-${item.id}`}
                            aria-hidden={!isExpanded}
                            inert={!isExpanded}
                            className={`grid ${accordionTransitionClass} ${
                              isExpanded
                                ? "grid-rows-[1fr] opacity-100"
                                : "grid-rows-[0fr] opacity-0 pointer-events-none"
                            }`}
                          >
                            <div className="overflow-hidden">
                              <ul className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 border-t border-[var(--pro-hairline)] pt-4">
                                {item.highlights.map((detail) => (
                                  <li
                                    key={detail}
                                    className="flex items-start gap-2.5 font-sans text-xs sm:text-sm leading-relaxed text-[var(--pro-ivory-muted)]"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="mt-2 size-1 shrink-0 bg-[var(--pro-signal)]"
                                    />
                                    <span>{detail}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
            </div>
          </div>

          {/* Part B: Academic Education Band (distinct directed reveal) */}
          {education.length > 0 && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-4">
                <ProScrambleText
                  id="timeline-education-heading"
                  as="h3"
                  text={ui.timeline.educationHeading}
                  className="pro-kicker text-[var(--pro-lime)] inline-block"
                />
                <div
                  data-pro-line
                  aria-hidden="true"
                  className="h-px flex-1 bg-[var(--pro-hairline)]"
                />
              </div>

              <div
                data-pro-stagger
                className="border-y border-[var(--pro-hairline-strong)] bg-[var(--pro-surface-1)]/60 py-7 px-5 sm:px-7 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10 items-start"
              >
                {education.map((edu) => (
                  <div
                    key={edu.id}
                    className="lg:col-span-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10 items-start"
                  >
                    <div
                      data-pro-stagger-item
                      className="lg:col-span-4 flex flex-col gap-2"
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--pro-lime)]">
                        <span
                          aria-hidden="true"
                          className="size-1.5 bg-[var(--pro-lime)]"
                        />
                        {edu.status}
                      </span>
                      <time className="font-mono text-xs sm:text-sm text-[var(--pro-ivory-muted)] tabular-nums">
                        {edu.period}
                      </time>
                      <span className="font-mono text-sm font-semibold text-[var(--pro-signal)] tabular-nums">
                        {ui.timeline.gpaLabel} {edu.gpa}
                      </span>
                    </div>

                    <div
                      data-pro-stagger-item
                      className="lg:col-span-8 flex flex-col gap-2"
                    >
                      <h4
                        key={`${locale}-${edu.id}`}
                        data-pro-mask
                        className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-[var(--pro-ivory)]"
                      >
                        {edu.degree}
                      </h4>
                      <p className="font-sans text-sm sm:text-base font-semibold text-[var(--pro-lime)]">
                        {edu.institution}
                      </p>
                      <p
                        data-pro-blur
                        className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)] max-w-2xl pt-1"
                      >
                        {edu.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </ProMotionScope>
    </section>
  );
}
