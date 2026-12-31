"use client";

import { useMemo, useRef, useState } from "react";
import { getExpertiseContent } from "@/data/i18n/content";
import type { TechnologyEntry } from "@/data/expertise";
import { useRpgTilt } from "@/components/rpg/motion/use-rpg-tilt";
import { useTranslations } from "@/lib/i18n/use-translations";

interface AttributeSpec {
  id: string;
  label: string;
  accentBorder: string;
  accentText: string;
  pipColor: string;
  techIds: readonly string[];
}

interface EquippedSpec {
  techId: string;
  slotLabel: string;
}

function ProfileAttributeButton({
  attr,
  isSelected,
  verifiedCount,
  verifiedLabel,
  onActivate,
}: {
  attr: AttributeSpec;
  isSelected: boolean;
  verifiedCount: number;
  verifiedLabel: string;
  onActivate: (id: string) => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);

  useRpgTilt(btnRef, {
    maxTilt: 7,
    perspective: 520,
    hoverScale: 1.018,
    smoothing: 0.22,
  });

  return (
    <button
      ref={btnRef}
      type="button"
      data-pixel-frame
      aria-pressed={isSelected}
      onMouseEnter={() => onActivate(attr.id)}
      onFocus={() => onActivate(attr.id)}
      onClick={() => onActivate(attr.id)}
      className={`w-full min-h-11 px-3 py-1.5 rounded-sm border text-left transition-colors duration-120 cursor-pointer rpg-tilt-card rpg-tilt-card-compact flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
        isSelected
          ? `bg-midnight-navy ${attr.accentBorder}`
          : "bg-midnight-navy/60 border-outline-variant hover:border-turquoise"
      }`}
    >
      <span aria-hidden="true" className="rpg-tilt-highlight z-0!" />
      <span className="relative z-1 font-body text-body-sm font-semibold text-warm-cream">
        {attr.label}
      </span>

      <span className="relative z-1 flex items-center gap-2 shrink-0">
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          {Array.from({ length: verifiedCount }).map((_, idx) => (
            <span
              key={idx}
              className={`w-2 h-2.5 rounded-[1px] ${attr.pipColor}`}
            />
          ))}
        </span>
        <span className={`font-label text-label-sm ${attr.accentText}`}>
          {verifiedLabel}
        </span>
      </span>
    </button>
  );
}

function EquippedTechLink({
  slotLabel,
  techName,
  isHighlighted,
}: {
  slotLabel: string;
  techName: string;
  isHighlighted: boolean;
}) {
  const linkRef = useRef<HTMLAnchorElement>(null);

  useRpgTilt(linkRef, {
    maxTilt: 7.5,
    perspective: 500,
    hoverScale: 1.02,
    smoothing: 0.22,
  });

  return (
    <a
      ref={linkRef}
      href="#expertise"
      data-pixel-frame
      className={`min-h-12 px-2.5 py-2 rounded-sm border text-left transition-colors duration-120 rpg-tilt-card rpg-tilt-card-compact flex flex-col justify-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
        isHighlighted
          ? "bg-midnight-navy border-pixel-yellow"
          : "bg-midnight-navy/60 border-outline-variant hover:border-turquoise"
      }`}
    >
      <span aria-hidden="true" className="rpg-tilt-highlight z-0!" />
      <span className="relative z-1 font-label text-label-sm tracking-wide text-sky-blue">
        {slotLabel}
      </span>
      <span className="relative z-1 font-body text-body-sm font-semibold text-warm-cream leading-tight">
        {techName}
      </span>
    </a>
  );
}

/**
 * Compact RPG Character Profile Sheet grounded in verified Expertise data.
 * Attributes count verified tools without invented levels or percentages.
 */
export function PlayerProfileSheet() {
  const { locale, t } = useTranslations();
  const expertise = useMemo(() => getExpertiseContent(locale), [locale]);

  const techMap = useMemo(() => {
    const map = new Map<string, TechnologyEntry>();
    for (const category of expertise.categories) {
      for (const tech of category.technologies) {
        map.set(tech.id, tech);
      }
    }
    return map;
  }, [expertise]);

  const attributes = useMemo<readonly AttributeSpec[]>(
    () => [
      {
        id: "attr-frontend",
        label: t.about.profile.attrFrontend,
        accentBorder: "border-sky-blue",
        accentText: "text-sky-blue",
        pipColor: "bg-sky-blue",
        techIds: [
          "typescript",
          "nextjs",
          "react",
          "tailwind-css",
          "alpinejs",
          "blade",
        ],
      },
      {
        id: "attr-backend",
        label: t.about.profile.attrBackend,
        accentBorder: "border-turquoise",
        accentText: "text-turquoise",
        pipColor: "bg-turquoise",
        techIds: ["laravel", "php"],
      },
      {
        id: "attr-database",
        label: t.about.profile.attrDatabase,
        accentBorder: "border-meadow-green",
        accentText: "text-meadow-green",
        pipColor: "bg-meadow-green",
        techIds: ["postgresql", "mysql"],
      },
      {
        id: "attr-uiux",
        label: t.about.profile.attrUiUx,
        accentBorder: "border-pixel-yellow",
        accentText: "text-pixel-yellow",
        pipColor: "bg-pixel-yellow",
        techIds: ["tailwind-css", "gsap"],
      },
      {
        id: "attr-problem-solving",
        label: t.about.profile.attrProblemSolving,
        accentBorder: "border-coral-red",
        accentText: "text-coral-red",
        pipColor: "bg-coral-red",
        techIds: ["postman", "git", "pnpm"],
      },
    ],
    [t],
  );

  const equippedItems = useMemo<readonly EquippedSpec[]>(
    () => [
      { techId: "typescript", slotLabel: t.about.profile.slotPrimary },
      { techId: "nextjs", slotLabel: t.about.profile.slotFramework },
      { techId: "react", slotLabel: t.about.profile.slotInterface },
      { techId: "tailwind-css", slotLabel: t.about.profile.slotStyling },
      { techId: "laravel", slotLabel: t.about.profile.slotBackend },
      { techId: "php", slotLabel: t.about.profile.slotServer },
      { techId: "postgresql", slotLabel: t.about.profile.slotDatabase },
      { techId: "mysql", slotLabel: t.about.profile.slotDatabase },
      { techId: "gsap", slotLabel: t.about.profile.slotMotion },
    ],
    [t],
  );

  const [activeAttrId, setActiveAttrId] = useState<string>("attr-frontend");

  const activeTechSet = useMemo(() => {
    const attr =
      attributes.find((item) => item.id === activeAttrId) ?? attributes[0];
    return new Set(attr.techIds);
  }, [activeAttrId, attributes]);

  return (
    <article
      data-scrub="up"
      aria-labelledby="player-profile-title"
      className="mt-4 lg:mt-5 rounded bg-deep-blue border-2 border-turquoise rpg-shadow p-4 sm:p-5 flex flex-col gap-4"
    >
      {/* Compact Profile Identity Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <h3
            id="player-profile-title"
            className="font-display text-label-md font-semibold tracking-[0.04em] text-pixel-yellow"
          >
            {t.about.profile.sheetLabel}
          </h3>
          <span className="px-2 py-0.5 rounded-xs bg-midnight-navy border border-sky-blue/60 font-label text-label-sm text-sky-blue">
            {t.about.profile.classLabel}: Full-Stack Developer
          </span>
        </div>

        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-midnight-navy/90 border border-meadow-green/60">
          <span className="font-label text-label-sm text-meadow-green">
            {t.about.profile.statusLabel}:
          </span>
          <span className="font-body text-body-sm font-medium text-warm-cream">
            {t.about.profile.statusValue}
          </span>
        </div>
      </header>

      {/* Two-Column RPG Sheet: Core Attributes + Equipped Technology */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Character Attributes (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-display text-label-md font-semibold tracking-[0.04em] text-sunset-orange">
              {t.about.profile.attributesHeading}
            </h4>
            <span className="font-body text-xs text-on-surface-variant">
              {t.about.profile.attributesBasis}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            {attributes.map((attr) => {
              const isSelected = activeAttrId === attr.id;
              const verifiedCount = attr.techIds.filter((id) =>
                techMap.has(id),
              ).length;

              return (
                <ProfileAttributeButton
                  key={attr.id}
                  attr={attr}
                  isSelected={isSelected}
                  verifiedCount={verifiedCount}
                  verifiedLabel={t.about.profile.toolsVerified(verifiedCount)}
                  onActivate={setActiveAttrId}
                />
              );
            })}
          </div>
        </div>

        {/* Equipped Technology Slots (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-label-md font-semibold tracking-[0.04em] text-turquoise">
              {t.about.profile.equippedHeading}
            </h4>
            <a
              href="#expertise"
              className="inline-flex min-h-11 min-w-11 items-center justify-end px-2 font-label text-label-sm text-on-surface-variant hover:text-pixel-yellow transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow rounded-xs"
            >
              {t.header.navLabels.expertise} →
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2">
            {equippedItems.map((item) => {
              const tech = techMap.get(item.techId);
              if (!tech) return null;

              return (
                <EquippedTechLink
                  key={item.techId}
                  slotLabel={item.slotLabel}
                  techName={tech.name}
                  isHighlighted={activeTechSet.has(item.techId)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}
