"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import {
  ProMotionScope,
  scrollToProTarget,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";
import { ProScrambleText } from "@/components/professional/typography/pro-scramble-text";
import { getProfessionalNavItems } from "@/data/professional/navigation";
import { getProfessionalContact } from "@/data/professional/shared";
import { getProfessionalUi } from "@/data/professional/ui";
import { useLocale } from "@/lib/i18n/locale-store";

interface ProFooterClientProps {
  year: ReactNode;
}

export function ProFooterClient({ year }: ProFooterClientProps) {
  const locale = useLocale();
  const ui = getProfessionalUi(locale);
  const navItems = getProfessionalNavItems(locale);
  const contact = getProfessionalContact(locale);
  const motionPaused = useProMotionDisabled();

  function handleSectionJump(
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) {
    if (scrollToProTarget(href, motionPaused)) {
      event.preventDefault();
    }
  }

  const transitionClass = motionPaused
    ? "transition-none"
    : "transition-[color,background-color,border-color,opacity,transform] duration-200 ease-out";

  return (
    <footer className="relative border-t border-[var(--pro-hairline)] bg-[var(--pro-near-black)] text-[var(--pro-ivory)]">
      <ProMotionScope>
        {/* Seamless Signal-to-Lime Seam Connecting Contact Climax into Footer */}
        <div
          data-pro-line
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-[var(--pro-signal)] via-[var(--pro-lime)] to-transparent"
        />

        <div className="pro-container py-14 sm:py-20 lg:py-24 flex flex-col gap-12 lg:gap-16">
          {/* Upper Band — Editorial Developer Statement & Direct Email CTA */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8 flex flex-col gap-4">
              <ProScrambleText
                id="footer-kicker"
                text={ui.footer.kicker}
                className="pro-kicker text-[var(--pro-signal)] inline-block self-start"
              />
              <p
                key={`footer-statement-${locale}`}
                data-pro-mask
                className="pro-display-section text-[var(--pro-ivory)] max-w-4xl"
              >
                {ui.footer.statement}
              </p>
            </div>

            <div
              className="lg:col-span-4 flex flex-col items-start lg:items-end gap-4"
              data-pro-reveal
            >
              <a
                href={contact.primaryEmail.href}
                aria-label={`${contact.primaryEmail.label}: ${contact.primaryEmail.value}`}
                className={`inline-flex min-h-11 items-center font-sans text-lg sm:text-xl font-semibold tracking-tight text-[var(--pro-lime)] border-b border-[var(--pro-lime)]/50 pb-1 hover:border-[var(--pro-lime)] hover:text-[var(--pro-ivory)] break-all ${transitionClass}`}
              >
                {contact.primaryEmail.value}
              </a>

              <a
                href={contact.primaryEmail.href}
                className={`pro-arrow-link inline-flex min-h-12 items-center gap-3 bg-[var(--pro-signal)] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pro-near-black)] hover:bg-[var(--pro-lime)] ${transitionClass}`}
              >
                <span>{ui.contact.sendEmail}</span>
                <span aria-hidden="true" className="pro-arrow-e">
                  →
                </span>
              </a>
            </div>
          </div>

          {/* Hairline Structural Rule */}
          <div
            data-pro-line
            aria-hidden="true"
            className="h-px w-full bg-[var(--pro-hairline-strong)]"
          />

          {/* Middle Directory — Section Index & Verified Channels */}
          <div
            data-pro-stagger
            className="grid grid-cols-1 gap-10 md:grid-cols-12 items-start"
          >
            {/* Brand & Identity */}
            <div
              data-pro-stagger-item
              className="md:col-span-4 flex flex-col gap-3"
            >
              <div className="inline-flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-8 items-center justify-center bg-[var(--pro-lime)] font-mono text-xs font-bold text-[var(--pro-near-black)]"
                >
                  {ui.navigation.brandInitials}
                </span>
                <span className="font-sans text-base font-bold uppercase tracking-[0.08em] text-[var(--pro-ivory)]">
                  {ui.navigation.brandName}
                </span>
              </div>
              <p className="font-sans text-sm leading-relaxed text-[var(--pro-ivory-muted)] max-w-xs">
                {ui.footer.tagline}
              </p>
              <div className="flex flex-col gap-1 pt-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--pro-ivory-subtle)]">
                <span className="text-[var(--pro-signal)]">
                  {ui.hero.eyebrow}
                </span>
                <span>
                  {ui.hero.locationLabel}:{" "}
                  <strong className="font-semibold text-[var(--pro-ivory-muted)]">
                    {ui.hero.locationValue}
                  </strong>
                </span>
              </div>
            </div>

            {/* Section Index */}
            <div
              data-pro-stagger-item
              className="md:col-span-4 flex flex-col gap-3"
            >
              <span className="pro-kicker">{ui.footer.navHeading}</span>
              <nav aria-label={ui.footer.navAria}>
                <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                  {navItems.map((item, idx) => (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={(event) => handleSectionJump(event, item.href)}
                        className={`inline-flex min-h-11 lg:min-h-10 items-center gap-2 font-sans text-sm text-[var(--pro-ivory-muted)] hover:text-[var(--pro-lime)] ${transitionClass}`}
                      >
                        <span className="font-mono text-[11px] text-[var(--pro-ivory-subtle)] tabular-nums">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* Verified External Channels */}
            <div
              data-pro-stagger-item
              className="md:col-span-4 flex flex-col gap-3"
            >
              <span className="pro-kicker">{ui.footer.socialHeading}</span>
              <ul className="flex flex-col border-t border-[var(--pro-hairline)]">
                {contact.channels.map((channel) => (
                  <li
                    key={channel.label}
                    className="border-b border-[var(--pro-hairline)]"
                  >
                    <a
                      href={channel.href}
                      target={channel.external ? "_blank" : undefined}
                      rel={channel.external ? "noopener noreferrer" : undefined}
                      aria-label={`${channel.label}: ${channel.value} (${ui.contact.opensInNewTab})`}
                      className={`pro-arrow-link group flex min-h-11 items-center justify-between gap-4 py-2 ${transitionClass}`}
                    >
                      <span className="font-sans text-sm font-semibold text-[var(--pro-ivory)] group-hover:text-[var(--pro-lime)]">
                        {channel.label}
                      </span>
                      <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--pro-ivory-subtle)] group-hover:text-[var(--pro-ivory)] truncate">
                        <span className="truncate">{channel.value}</span>
                        <span aria-hidden="true" className="pro-arrow-ne">
                          ↗
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Bar — Copyright, Mode Switcher & Back to Top */}
          <div className="pt-6 border-t border-[var(--pro-hairline)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-xs text-[var(--pro-ivory-subtle)]">
              © {year} {ui.footer.copyrightOwner}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/"
                prefetch={false}
                aria-label={ui.modeSwitcher.toRpgAria}
                className={`pro-arrow-link inline-flex min-h-11 lg:min-h-10 items-center gap-2 border border-[var(--pro-hairline-strong)] px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--pro-ivory)] hover:border-[var(--pro-signal)] hover:bg-[var(--pro-signal)] hover:text-[var(--pro-near-black)] ${transitionClass}`}
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 bg-[var(--pro-signal)]"
                />
                <span>{ui.modeSwitcher.toRpgLabel}</span>
                <span aria-hidden="true" className="pro-arrow-ne">
                  ↗
                </span>
              </Link>

              <Link
                href="#home"
                onClick={(event) => handleSectionJump(event, "#home")}
                className={`pro-arrow-link inline-flex min-h-11 lg:min-h-10 items-center gap-1.5 font-mono text-xs text-[var(--pro-ivory-muted)] hover:text-[var(--pro-lime)] ${transitionClass}`}
              >
                <span>{ui.footer.backToTop}</span>
                <span aria-hidden="true" className="pro-arrow-n">
                  ↑
                </span>
              </Link>
            </div>
          </div>
        </div>
      </ProMotionScope>
    </footer>
  );
}
