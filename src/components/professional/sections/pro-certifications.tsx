"use client";

import {
  ProMotionScope,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";
import { ProScrambleText } from "@/components/professional/typography/pro-scramble-text";
import { ProSplitReveal } from "@/components/professional/typography/pro-split-reveal";
import { getProfessionalCertifications } from "@/data/professional/shared";
import { getProfessionalUi } from "@/data/professional/ui";
import { useLocale } from "@/lib/i18n/locale-store";

export function ProCertifications() {
  const locale = useLocale();
  const ui = getProfessionalUi(locale);
  const certifications = getProfessionalCertifications(locale);
  const motionPaused = useProMotionDisabled();

  const transitionClass = motionPaused
    ? "transition-none"
    : "transition-[color,background-color,border-color,opacity] duration-200 ease-out";

  return (
    <section
      id="certifications"
      aria-labelledby="pro-certifications-title"
      className="border-b border-[var(--pro-hairline)] bg-[var(--pro-near-black)] text-[var(--pro-ivory)]"
    >
      <ProMotionScope>
        <div className="pro-container pro-section-pad flex flex-col gap-12 lg:gap-16">
          {/* Editorial Section Header */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <ProScrambleText
                id="certifications-eyebrow"
                text={`07 / ${ui.certifications.eyebrow}`}
                className="pro-kicker text-[var(--pro-signal)] inline-block tabular-nums"
              />
              <span
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pro-ivory-subtle)] tabular-nums"
                data-pro-blur
              >
                {String(certifications.entries.length).padStart(2, "0")}{" "}
                {ui.certifications.title}
              </span>
            </div>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <h2
                key={`certifications-title-${locale}`}
                id="pro-certifications-title"
                data-pro-mask
                className="pro-display-section text-[var(--pro-ivory)]"
              >
                {ui.certifications.title}
              </h2>

              <p
                data-pro-blur
                className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)] max-w-md"
              >
                {ui.certifications.subtitle}
              </p>
            </div>

            <div
              data-pro-line
              aria-hidden="true"
              className="mt-2 h-px w-full bg-[var(--pro-hairline-strong)]"
            />
          </div>

          {/* Verified Credential Ledger */}
          <ol
            data-pro-row-group
            className="flex flex-col border-t border-[var(--pro-hairline)]"
          >
            {certifications.entries.map((entry) => {
              const verifyLabel =
                entry.linkLabel ?? ui.certifications.verifyLabel;

              return (
                <li
                  key={entry.id}
                  data-pro-row
                  className={`group relative border-b border-[var(--pro-hairline)] py-7 sm:py-9 pl-4 sm:pl-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 items-start ${transitionClass} hover:border-b-[var(--pro-hairline-strong)] hover:bg-[var(--pro-surface-1)]/30`}
                >
                  {/* Row Left Accent Bar (hover / keyboard focus-within) */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0 bottom-0 left-0 w-[2px] origin-top scale-y-0 bg-[var(--pro-lime)] group-hover:scale-y-100 group-focus-within:scale-y-100 ${
                      motionPaused
                        ? "transition-none"
                        : "transition-transform duration-220 ease-out"
                    }`}
                  />

                  {/* Column 1: Index, Title, Issuer & Summary */}
                  <div className="lg:col-span-5 flex flex-col gap-2">
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`font-mono text-xs font-semibold text-[var(--pro-lime)] tabular-nums ${
                          motionPaused
                            ? "transition-none"
                            : "transition-transform duration-180 group-hover:translate-x-1"
                        }`}
                      >
                        {entry.index}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pro-signal)]">
                        {entry.organization}
                      </span>
                    </div>

                    <h3 className="font-sans text-lg sm:text-xl font-bold tracking-tight text-[var(--pro-ivory)] leading-snug group-hover:text-[var(--pro-lime)]">
                      <ProSplitReveal text={entry.title} />
                    </h3>

                    <p className="font-sans text-sm leading-relaxed text-[var(--pro-ivory-muted)]">
                      {entry.summary}
                    </p>
                  </div>

                  {/* Column 2: Verified Dates, Credential ID & Covered Skills */}
                  <dl className="lg:col-span-4 flex flex-col gap-3">
                    <div className="flex flex-col gap-0.5">
                      <dt className="pro-kicker">
                        {ui.certifications.issuedLabel}
                      </dt>
                      <dd className="font-mono text-xs text-[var(--pro-ivory)] tabular-nums">
                        {entry.period}
                        {entry.expiresAt
                          ? ` · ${ui.certifications.expiresPrefix} ${entry.expiresAt}`
                          : ""}
                      </dd>
                    </div>

                    {entry.credentialId && (
                      <div className="flex flex-col gap-0.5">
                        <dt className="pro-kicker">
                          {ui.certifications.credentialIdLabel}
                        </dt>
                        <dd className="font-mono text-xs break-all text-[var(--pro-ivory-muted)]">
                          {entry.credentialId}
                        </dd>
                      </div>
                    )}

                    {entry.skills && entry.skills.length > 0 && (
                      <div className="flex flex-col gap-1">
                        <dt className="pro-kicker">
                          {ui.certifications.skillsLabel}
                        </dt>
                        <dd className="font-mono text-xs text-[var(--pro-lime)]/90">
                          {entry.skills.join(" · ")}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Column 3: Real Credential Verification Link Only When URL Exists */}
                  <div className="lg:col-span-3 flex lg:justify-end">
                    {entry.linkUrl && (
                      <a
                        href={entry.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${verifyLabel} — ${entry.title} (${ui.contact.opensInNewTab})`}
                        className={`pro-arrow-link inline-flex min-h-11 items-center gap-2 border border-[var(--pro-hairline-strong)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pro-ivory)] hover:border-[var(--pro-lime)] hover:text-[var(--pro-lime)] ${transitionClass}`}
                      >
                        <span>{verifyLabel}</span>
                        <span aria-hidden="true" className="pro-arrow-ne">
                          ↗
                        </span>
                      </a>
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
