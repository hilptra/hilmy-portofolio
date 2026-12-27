"use client";

import { useRef } from "react";
import { ProCopyEmailButton } from "@/components/professional/contact/pro-copy-email-button";
import {
  ProMotionScope,
  useProMagnetic,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";
import { getProfessionalContact } from "@/data/professional/shared";
import { getProfessionalUi } from "@/data/professional/ui";
import { useLocale } from "@/lib/i18n/locale-store";

export function ProContact() {
  const locale = useLocale();
  const ui = getProfessionalUi(locale);
  const contact = getProfessionalContact(locale);
  const motionPaused = useProMotionDisabled();
  const sendEmailCtaRef = useRef<HTMLAnchorElement>(null);

  useProMagnetic(sendEmailCtaRef, { maxOffset: 6 });

  const transitionClass = motionPaused
    ? "transition-none"
    : "transition-[color,background-color,border-color,opacity] duration-200 ease-out";

  return (
    <section
      id="contact"
      aria-labelledby="pro-contact-title"
      className="bg-[var(--pro-near-black)] text-[var(--pro-ivory)]"
    >
      <ProMotionScope>
        <div className="pro-container pro-section-pad flex flex-col gap-12 lg:gap-16">
          {/* Editorial Section Header */}
          <div className="flex flex-col gap-4">
            <span
              key={`contact-eyebrow-${locale}`}
              className="pro-kicker text-[var(--pro-signal)] inline-block tabular-nums self-start"
              data-pro-scramble
            >
              08 / {ui.contact.eyebrow}
            </span>

            <h2
              key={`contact-title-${locale}`}
              id="pro-contact-title"
              data-pro-mask
              className="pro-display-hero uppercase text-[var(--pro-ivory)] max-w-4xl"
            >
              {contact.headlineLines.map((line, idx) => (
                <span
                  key={line}
                  className={
                    idx === contact.headlineLines.length - 1
                      ? "block text-[var(--pro-lime)]"
                      : "block"
                  }
                >
                  {line}
                </span>
              ))}
            </h2>

            <div
              data-pro-line
              aria-hidden="true"
              className="mt-4 h-px w-full bg-gradient-to-r from-[var(--pro-signal)] via-[var(--pro-hairline-strong)] to-transparent"
            />
          </div>

          {/* Closing Contact Grid: Direct Email & Actions (Left) + Verified Channels (Right) */}
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 items-start">
            <div
              className="lg:col-span-7 flex flex-col gap-6"
              data-pro-reveal
            >
              <div className="flex flex-col gap-3">
                <span
                  key={`contact-email-label-${locale}`}
                  className="pro-kicker inline-block self-start"
                  data-pro-scramble
                >
                  {ui.contact.emailCardLabel}
                </span>
                <p
                  data-pro-blur
                  className="font-sans text-base sm:text-lg leading-relaxed text-[var(--pro-ivory-muted)] max-w-prose"
                >
                  {ui.contact.subtitle}
                </p>
                <p
                  data-pro-blur
                  className="font-sans text-sm leading-relaxed text-[var(--pro-ivory-subtle)] max-w-prose"
                >
                  {contact.supportingCopy}
                </p>
              </div>

              <div>
                <a
                  href={contact.primaryEmail.href}
                  className={`inline-flex min-h-11 items-center font-sans text-2xl sm:text-3xl font-bold tracking-tight text-[var(--pro-ivory)] border-b-2 border-[var(--pro-signal)] pb-1 hover:text-[var(--pro-lime)] hover:border-[var(--pro-lime)] break-all ${transitionClass}`}
                >
                  {contact.primaryEmail.value}
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  ref={sendEmailCtaRef}
                  href={contact.primaryEmail.href}
                  className={`pro-arrow-link inline-flex min-h-12 items-center justify-center gap-3 bg-[var(--pro-signal)] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pro-near-black)] hover:bg-[var(--pro-lime)] ${transitionClass}`}
                >
                  <span>{ui.contact.sendEmail}</span>
                  <span aria-hidden="true" className="pro-arrow-e">
                    →
                  </span>
                </a>

                <ProCopyEmailButton email={contact.primaryEmail.value} />
              </div>
            </div>

            {/* Verified External Channels */}
            <aside
              aria-label={ui.contact.channelsHeading}
              data-pro-reveal
              className="lg:col-span-5 flex flex-col gap-4"
            >
              <h3
                key={`contact-channels-heading-${locale}`}
                className="pro-kicker inline-block self-start"
                data-pro-scramble
              >
                {ui.contact.channelsHeading}
              </h3>

              <ul
                data-pro-stagger
                className="flex flex-col border-t border-[var(--pro-hairline)]"
              >
                {contact.channels.map((channel, idx) => (
                  <li
                    key={channel.label}
                    data-pro-stagger-item
                    className="border-b border-[var(--pro-hairline)]"
                  >
                    <a
                      href={channel.href}
                      target={channel.external ? "_blank" : undefined}
                      rel={channel.external ? "noopener noreferrer" : undefined}
                      aria-label={`${channel.label}: ${channel.value}${
                        channel.external ? ` (${ui.contact.opensInNewTab})` : ""
                      }`}
                      className={`pro-arrow-link group relative flex min-h-16 items-center justify-between gap-4 py-3 pl-3 ${transitionClass}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-2 bottom-2 left-0 w-[2px] origin-top scale-y-0 bg-[var(--pro-lime)] group-hover:scale-y-100 group-focus-visible:scale-y-100 ${
                          motionPaused
                            ? "transition-none"
                            : "transition-transform duration-200 ease-out"
                        }`}
                      />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span
                          className={`font-mono text-[11px] font-semibold uppercase tracking-[0.12em] ${
                            idx === 0
                              ? "text-[var(--pro-lime)]"
                              : idx === 1
                                ? "text-[var(--pro-signal)]"
                                : "text-[var(--pro-ivory-muted)]"
                          }`}
                        >
                          {channel.label}
                        </span>
                        <span className="font-sans text-base font-semibold text-[var(--pro-ivory)] group-hover:text-[var(--pro-lime)] truncate">
                          {channel.value}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className="pro-arrow-ne shrink-0 font-mono text-sm text-[var(--pro-ivory-subtle)] group-hover:text-[var(--pro-lime)]"
                      >
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </ProMotionScope>
    </section>
  );
}
