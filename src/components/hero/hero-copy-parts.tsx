"use client";

import { useRef } from "react";
import { contactContent } from "@/data/contact";
import { useRpgMagnetic } from "@/components/rpg/motion/use-rpg-magnetic";
import { useRpgTilt } from "@/components/rpg/motion/use-rpg-tilt";
import {
  renderRpgKeywords,
  type RpgKeywordEntry,
} from "@/components/rpg/typography/rpg-interactive-keyword";
import { RpgTypewriter } from "@/components/rpg/typography/rpg-typewriter";

const HERO_RPG_KEYWORDS: readonly RpgKeywordEntry[] = [
  {
    phrase: "frontend interfaces",
    imageSrc: "/images/web-preview/pakelagi.png",
    caption: "Pakelagi · Next.js",
    loreTag: "Frontend Quest · React & TS",
  },
  {
    phrase: "antarmuka frontend",
    imageSrc: "/images/web-preview/pakelagi.png",
    caption: "Pakelagi · Next.js",
    loreTag: "Frontend Quest · React & TS",
  },
  {
    phrase: "backend APIs",
    imageSrc: "/images/web-preview/city-library.png",
    caption: "City Library · Laravel",
    loreTag: "Backend Forge · REST API",
  },
  {
    phrase: "backend API",
    imageSrc: "/images/web-preview/city-library.png",
    caption: "City Library · Laravel",
    loreTag: "Backend Forge · REST API",
  },
];

const linkColors: Record<string, string> = {
  GitHub: "text-sky-blue hover:text-pixel-yellow",
  LinkedIn: "text-meadow-green hover:text-pixel-yellow",
};

export function HeroRoleWriter({
  words,
}: {
  words: readonly string[];
}) {
  return (
    <div data-hero-story-role className="max-w-lg -mt-0.5">
      <p
        data-hero-line
        className="font-headline text-headline-md sm:text-headline-lg lg:text-[1.25rem] xl:text-[1.4375rem] 2xl:text-[1.5625rem] font-bold uppercase leading-[1.22] tracking-normal text-pixel-yellow"
      >
        <RpgTypewriter words={words} />
      </p>
    </div>
  );
}

export function HeroDescription({ description }: { description: string }) {
  return (
    <div data-hero-story-description className="max-w-prose">
      <p
        data-hero-body
        className="font-body text-body-md sm:text-body-lg xl:text-[1.0625rem] leading-[1.58] text-warm-cream/90 text-pretty"
      >
        {renderRpgKeywords(description, HERO_RPG_KEYWORDS)}
      </p>
    </div>
  );
}

export function HeroCtaGroup({
  exploreLabel,
  contactLabel,
}: {
  exploreLabel: string;
  contactLabel: string;
}) {
  const primaryCtaRef = useRef<HTMLAnchorElement>(null);
  const secondaryCtaRef = useRef<HTMLAnchorElement>(null);

  useRpgTilt(primaryCtaRef, { highlightOnly: true });
  useRpgTilt(secondaryCtaRef, { highlightOnly: true });
  useRpgMagnetic(primaryCtaRef, { strength: 5 });
  useRpgMagnetic(secondaryCtaRef, { strength: 5 });

  return (
    <div data-hero-story-cta className="w-full sm:w-auto">
      <div
        data-hero-cta
        className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-gutter-md w-full sm:w-auto"
      >
        <a
          ref={primaryCtaRef}
          href="#work"
          className="inline-flex min-h-12 xl:min-h-13.5 items-center justify-center gap-1.5 sm:gap-gutter-sm px-2.5 sm:px-gutter-lg py-2.5 sm:py-3 rounded-sm bg-pixel-yellow text-midnight-navy border-2 border-warm-cream rpg-shadow rpg-btn-press rpg-tilt-card hover:bg-sunset-orange transition-colors duration-120 whitespace-nowrap"
        >
          <span aria-hidden="true" className="rpg-tilt-highlight" />
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className="size-3.5 sm:size-4.5 shrink-0"
          >
            <path
              d="M3 5H15V13H3V5Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M6.5 7.5V10.5M5 9H8"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <rect x="11" y="7.5" width="1.5" height="1.5" fill="currentColor" />
            <rect x="12.5" y="9" width="1.5" height="1.5" fill="currentColor" />
          </svg>
          <span className="font-sans text-[12px] sm:text-[15px] font-semibold">
            {exploreLabel}
          </span>
        </a>

        <a
          ref={secondaryCtaRef}
          href="#contact"
          className="inline-flex min-h-12 xl:min-h-13.5 items-center justify-center gap-1.5 sm:gap-gutter-sm px-2.5 sm:px-gutter-lg py-2.5 sm:py-3 rounded-sm bg-dark-teal text-warm-cream border-2 border-turquoise rpg-shadow rpg-btn-press rpg-tilt-card hover:bg-turquoise hover:text-midnight-navy transition-colors duration-120 whitespace-nowrap"
        >
          <span aria-hidden="true" className="rpg-tilt-highlight" />
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className="size-3.5 sm:size-4.5 shrink-0"
          >
            <path
              d="M3 4L7 2.5L11 4L15 2.5V14L11 15.5L7 14L3 15.5V4Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M7 2.5V14M11 4V15.5"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
          <span className="font-sans text-[12px] sm:text-[15px] font-semibold">
            {contactLabel}
          </span>
        </a>
      </div>
    </div>
  );
}

export function HeroSocialLinks({ linksLabel }: { linksLabel: string }) {
  const quickLinks = [
    ...contactContent.channels.filter(
      (channel) => channel.label === "GitHub" || channel.label === "LinkedIn",
    ),
    contactContent.primaryEmail,
  ];

  return (
    <div data-hero-story-links className="w-full max-w-full">
      <div className="inline-flex flex-wrap items-center gap-x-gutter-md gap-y-1 px-3.5 py-1.5 rounded-sm bg-deep-blue border-2 border-outline-variant rpg-shadow max-w-full">
        <span className="font-label text-label-md uppercase tracking-[0.08em] text-on-surface-variant">
          {linksLabel}
        </span>
        {quickLinks.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.external ? "_blank" : undefined}
            rel={link.external ? "noopener noreferrer" : undefined}
            className={`inline-flex min-h-11 min-w-11 lg:min-h-8 lg:min-w-0 items-center justify-center gap-1.5 font-sans text-[13px] font-semibold transition-colors duration-120 ${
              linkColors[link.label] ??
              "text-candy-pink hover:text-pixel-yellow"
            }`}
          >
            <span>{link.label}</span>
            {link.external && <span aria-hidden="true">↗</span>}
          </a>
        ))}
      </div>
    </div>
  );
}
