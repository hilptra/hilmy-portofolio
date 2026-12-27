"use client";

import { ProMotionScope } from "@/components/professional/motion/pro-motion";
import { ProScrambleText } from "@/components/professional/typography/pro-scramble-text";
import {
  renderInteractiveKeywords,
  type InteractiveKeywordEntry,
} from "@/components/professional/typography/pro-interactive-keyword";

const ABOUT_KEYWORDS: readonly InteractiveKeywordEntry[] = [
  {
    phrase: "hands-on projects",
    imageSrc: "/images/web-preview/gamevo.png",
    caption: "Gamevo · Full-Stack",
  },
  {
    phrase: "proyek nyata",
    imageSrc: "/images/web-preview/gamevo.png",
    caption: "Gamevo · Full-Stack",
  },
];
import { getProfessionalAbout } from "@/data/professional/shared";
import { getProfessionalEducation } from "@/data/professional/timeline";
import { getProfessionalUi } from "@/data/professional/ui";
import { useLocale } from "@/lib/i18n/locale-store";

export function ProAbout() {
  const locale = useLocale();
  const ui = getProfessionalUi(locale);
  const about = getProfessionalAbout(locale);
  const education = getProfessionalEducation(locale)[0];

  return (
    <section
      id="about"
      aria-labelledby="pro-about-title"
      className="border-b border-[var(--pro-hairline)] bg-[var(--pro-near-black)] text-[var(--pro-ivory)]"
    >
      <ProMotionScope>
        <div className="pro-container pro-section-pad flex flex-col gap-12 lg:gap-16">
          {/* Section Header */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <ProScrambleText
                id="about-eyebrow"
                text={`02 / ${ui.about.eyebrow}`}
                className="pro-kicker text-[var(--pro-signal)] inline-block tabular-nums"
              />
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pro-ivory-subtle)]" data-pro-blur>
                {about.sidebar.roleValue}
              </span>
            </div>

            <h2
              key={`about-title-${locale}`}
              id="pro-about-title"
              data-pro-mask
              className="pro-display-section text-[var(--pro-ivory)]"
            >
              {ui.about.title}
            </h2>

            <div
              data-pro-line
              aria-hidden="true"
              className="mt-2 h-px w-full bg-[var(--pro-hairline-strong)]"
            />
          </div>

          {/* Asymmetric Editorial Grid: Left Factual Metadata / Right Narrative & Principles */}
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 items-start">
            {/* Left Column — Editorial Metadata List (sequential hairline entries) */}
            <aside
              aria-label={ui.about.profileCardHeading}
              className="lg:col-span-4"
            >
              <dl
                data-pro-stagger
                className="flex flex-col border-t border-[var(--pro-hairline)]"
              >
                <div
                  data-pro-stagger-item
                  className="border-b border-[var(--pro-hairline)] py-4 flex flex-col gap-1 transition-colors duration-200 hover:border-b-[var(--pro-hairline-strong)]"
                >
                  <dt className="pro-kicker">{ui.about.roleLabel}</dt>
                  <dd className="font-sans text-base font-semibold text-[var(--pro-ivory)]">
                    {about.sidebar.roleValue}
                  </dd>
                </div>

                <div
                  data-pro-stagger-item
                  className="border-b border-[var(--pro-hairline)] py-4 flex flex-col gap-1 transition-colors duration-200 hover:border-b-[var(--pro-hairline-strong)]"
                >
                  <dt className="pro-kicker">{ui.about.locationLabel}</dt>
                  <dd className="font-sans text-base font-medium text-[var(--pro-ivory)]">
                    {ui.about.locationValue}
                  </dd>
                </div>

                <div
                  data-pro-stagger-item
                  className="border-b border-[var(--pro-hairline)] py-4 flex flex-col gap-1 transition-colors duration-200 hover:border-b-[var(--pro-hairline-strong)]"
                >
                  <dt className="pro-kicker">{ui.about.focusLabel}</dt>
                  <dd className="font-sans text-base font-medium text-[var(--pro-lime)]">
                    {about.sidebar.explorationValue}
                  </dd>
                </div>

                {education && (
                  <div
                    data-pro-stagger-item
                    className="border-b border-[var(--pro-hairline)] py-4 flex flex-col gap-1.5 transition-colors duration-200 hover:border-b-[var(--pro-hairline-strong)]"
                  >
                    <dt className="pro-kicker">{ui.about.educationLabel}</dt>
                    <dd className="font-sans text-base font-semibold text-[var(--pro-ivory)] leading-snug">
                      {education.institution}
                    </dd>
                    <dd className="font-sans text-sm text-[var(--pro-ivory-muted)]">
                      {education.degree}
                    </dd>
                    <dd className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums">
                      <span className="text-[var(--pro-ivory-subtle)]">
                        {education.period}
                      </span>
                      <span className="text-[var(--pro-lime)] font-semibold">
                        {ui.timeline.gpaLabel} {education.gpa}
                      </span>
                    </dd>
                  </div>
                )}
              </dl>
            </aside>

            {/* Right Column — Editorial Statement, Narrative Paragraphs & Principles Index */}
            <div className="lg:col-span-8 flex flex-col gap-10 lg:gap-12">
              <div className="flex flex-col gap-6">
                <p
                  key={`about-statement-${locale}`}
                  data-pro-mask
                  className="font-sans text-[clamp(1.625rem,1.1rem+2vw,2.75rem)] font-bold tracking-[-0.025em] text-[var(--pro-ivory)] leading-[1.12] max-w-2xl"
                >
                  {about.headlineLines.map((line, idx) => (
                    <span
                      key={line}
                      className={
                        idx === about.headlineLines.length - 1
                          ? "text-[var(--pro-signal)]"
                          : ""
                      }
                    >
                      {idx > 0 ? " " : ""}
                      {line}
                    </span>
                  ))}
                </p>

                <div
                  data-pro-line
                  aria-hidden="true"
                  className="h-px w-16 bg-[var(--pro-signal)]"
                />

                {about.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    data-pro-blur
                    className="font-sans text-base sm:text-lg leading-relaxed text-[var(--pro-ivory-muted)] max-w-2xl text-pretty"
                  >
                    {renderInteractiveKeywords(paragraph, ABOUT_KEYWORDS)}
                  </p>
                ))}
              </div>

              {/* Engineering Principles — Architectural Ruled Index (no generic cards) */}
              <div className="flex flex-col gap-4">
                <ProScrambleText
                  id="about-principles-heading"
                  as="h3"
                  text={ui.about.principlesHeading}
                  className="pro-kicker inline-block"
                />

                <ol
                  data-pro-stagger
                  className="grid grid-cols-1 sm:grid-cols-3 border-t border-[var(--pro-hairline)]"
                >
                  {about.principles.map((principle, idx) => (
                    <li
                      key={principle.index}
                      data-pro-stagger-item
                      className={`group border-b border-[var(--pro-hairline)] py-5 sm:py-6 flex flex-col gap-2.5 transition-colors duration-200 hover:border-b-[var(--pro-lime)]/55 ${
                        idx > 0 ? "sm:border-l sm:pl-6" : ""
                      } ${idx < about.principles.length - 1 ? "sm:pr-6" : ""}`}
                    >
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          idx === 1
                            ? "text-[var(--pro-signal)]"
                            : "text-[var(--pro-lime)]"
                        }`}
                      >
                        {principle.index}
                      </span>
                      <h4 className="font-sans text-lg font-bold tracking-tight text-[var(--pro-ivory)]">
                        {principle.title}
                      </h4>
                      <p className="font-sans text-sm leading-relaxed text-[var(--pro-ivory-muted)]">
                        {principle.summary}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </ProMotionScope>
    </section>
  );
}
