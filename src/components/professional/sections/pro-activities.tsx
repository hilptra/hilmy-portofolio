"use client";

import {
  ProMotionScope,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";
import { ProScrambleText } from "@/components/professional/typography/pro-scramble-text";
import { ProSplitReveal } from "@/components/professional/typography/pro-split-reveal";
import { getProfessionalActivities } from "@/data/professional/shared";
import { getProfessionalUi } from "@/data/professional/ui";
import { useLocale } from "@/lib/i18n/locale-store";

export function ProActivities() {
  const locale = useLocale();
  const ui = getProfessionalUi(locale);
  const activities = getProfessionalActivities(locale);
  const motionPaused = useProMotionDisabled();

  const transitionClass = motionPaused
    ? "transition-none"
    : "transition-[color,background-color,border-color,opacity] duration-200 ease-out";

  return (
    <section
      id="activities"
      aria-labelledby="pro-activities-title"
      className="border-b border-[var(--pro-hairline)] bg-[var(--pro-near-black)] text-[var(--pro-ivory)]"
    >
      <ProMotionScope>
        <div className="pro-container pro-section-pad flex flex-col gap-12 lg:gap-16">
          {/* Editorial Section Header */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <ProScrambleText
                id="activities-eyebrow"
                text={`06 / ${ui.activities.eyebrow}`}
                className="pro-kicker text-[var(--pro-signal)] inline-block tabular-nums"
              />
              <span
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pro-ivory-subtle)] tabular-nums"
                data-pro-blur
              >
                {String(activities.entries.length).padStart(2, "0")}{" "}
                {ui.activities.title}
              </span>
            </div>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <h2
                key={`activities-title-${locale}`}
                id="pro-activities-title"
                data-pro-mask
                className="pro-display-section text-[var(--pro-ivory)]"
              >
                {ui.activities.title}
              </h2>

              <p
                data-pro-blur
                className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)] max-w-md"
              >
                {ui.activities.subtitle}
              </p>
            </div>

            <div
              data-pro-line
              aria-hidden="true"
              className="mt-2 h-px w-full bg-[var(--pro-hairline-strong)]"
            />
          </div>

          {/* Non-Professional Activity Narrative Index */}
          <ol
            data-pro-row-group
            className="flex flex-col border-t border-[var(--pro-hairline)]"
          >
            {activities.entries.map((entry, idx) => {
              const actionLabel =
                entry.linkLabel ?? ui.activities.readPaperLabel;

              return (
                <li
                  key={entry.id}
                  data-pro-row
                  className={`group relative border-b border-[var(--pro-hairline)] py-7 sm:py-9 pl-4 sm:pl-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 items-start ${transitionClass} hover:border-b-[var(--pro-hairline-strong)] hover:bg-[var(--pro-surface-1)]/30`}
                >
                  {/* Row Left Accent Bar (hover / keyboard focus-within) */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0 bottom-0 left-0 w-[2px] origin-top scale-y-0 bg-[var(--pro-signal)] group-hover:scale-y-100 group-focus-within:scale-y-100 ${
                      motionPaused
                        ? "transition-none"
                        : "transition-transform duration-220 ease-out"
                    }`}
                  />

                  {/* Column 1: Index, Category Tag & Period */}
                  <div className="lg:col-span-3 flex flex-col gap-1.5">
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          idx % 2 === 0
                            ? "text-[var(--pro-signal)]"
                            : "text-[var(--pro-lime)]"
                        } ${
                          motionPaused
                            ? "transition-none"
                            : "transition-transform duration-180 group-hover:translate-x-1"
                        }`}
                      >
                        {entry.index}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pro-ivory-muted)] group-hover:text-[var(--pro-ivory)]">
                        {entry.category}
                      </span>
                    </div>

                    <time className="font-mono text-xs text-[var(--pro-ivory-subtle)] tabular-nums">
                      {entry.period}
                    </time>
                  </div>

                  {/* Column 2: Role / Activity Title & Organization */}
                  <div className="lg:col-span-4 flex flex-col gap-1">
                    <h3 className="font-sans text-lg sm:text-xl font-bold tracking-tight text-[var(--pro-ivory)] group-hover:text-[var(--pro-lime)]">
                      <ProSplitReveal text={entry.title} />
                    </h3>
                    <p className="font-sans text-sm font-semibold text-[var(--pro-lime)]">
                      {entry.organization}
                    </p>
                  </div>

                  {/* Column 3: Narrative Summary, Factual Highlights & Verified Link */}
                  <div className="lg:col-span-5 flex flex-col gap-3">
                    <p className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)]">
                      {entry.summary}
                    </p>

                    {entry.details && entry.details.length > 0 && (
                      <ul className="flex flex-col gap-1.5 border-l border-[var(--pro-hairline-strong)] pl-3.5">
                        {entry.details.map((detail) => (
                          <li
                            key={detail}
                            className="font-sans text-xs sm:text-sm leading-relaxed text-[var(--pro-ivory-subtle)]"
                          >
                            {detail}
                          </li>
                        ))}
                      </ul>
                    )}

                    {entry.linkUrl && (
                      <div className="pt-1">
                        <a
                          href={entry.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${actionLabel} — ${entry.organization} (${ui.contact.opensInNewTab})`}
                          className={`pro-arrow-link inline-flex min-h-11 lg:min-h-10 items-center gap-2 border border-[var(--pro-hairline-strong)] px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pro-ivory)] hover:border-[var(--pro-signal)] hover:text-[var(--pro-signal)] ${transitionClass}`}
                        >
                          <span>{actionLabel}</span>
                          <span aria-hidden="true" className="pro-arrow-ne">
                            ↗
                          </span>
                        </a>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </ProMotionScope>
    </section>
  );
}
