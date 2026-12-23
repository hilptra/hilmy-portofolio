"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  getAboutContent,
  getExpertiseContent,
} from "@/data/i18n/content";
import type { TechnologyEntry } from "@/data/expertise";
import { useTranslations } from "@/lib/i18n/use-translations";

interface AttributeSpec {
  id: string;
  label: string;
  accentBorder: string;
  accentText: string;
  pipColor: string;
  techIds: readonly string[];
  descriptionOverride?: string;
}

interface EquippedSpec {
  techId: string;
  slotLabel: string;
}

type InspectSelection =
  | { kind: "attribute"; id: string }
  | { kind: "equipment"; id: string };

/**
 * Interactive RPG Character Profile Sheet grounded in verified Expertise & About
 * data. Attributes count verified tools without invented levels or percentages.
 */
export function PlayerProfileSheet() {
  const { locale, t } = useTranslations();
  const expertise = useMemo(() => getExpertiseContent(locale), [locale]);
  const about = useMemo(() => getAboutContent(locale), [locale]);

  const techMap = useMemo(() => {
    const map = new Map<string, TechnologyEntry>();
    for (const category of expertise.categories) {
      for (const tech of category.technologies) {
        map.set(tech.id, tech);
      }
    }
    return map;
  }, [expertise]);

  const attributes = useMemo<readonly AttributeSpec[]>(() => {
    const frontendDesc =
      expertise.categories.find((c) => c.id === "frontend")?.description ?? "";
    const backendDesc =
      expertise.categories.find((c) => c.id === "backend")?.description ?? "";
    const databaseDesc =
      expertise.categories.find((c) => c.id === "database")?.description ?? "";
    const uiUxDesc =
      techMap.get("tailwind-css")?.description ?? frontendDesc;
    const problemSolvingDesc =
      about.principles[2]?.summary ?? "";

    return [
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
        descriptionOverride: frontendDesc,
      },
      {
        id: "attr-backend",
        label: t.about.profile.attrBackend,
        accentBorder: "border-turquoise",
        accentText: "text-turquoise",
        pipColor: "bg-turquoise",
        techIds: ["laravel", "php"],
        descriptionOverride: backendDesc,
      },
      {
        id: "attr-database",
        label: t.about.profile.attrDatabase,
        accentBorder: "border-meadow-green",
        accentText: "text-meadow-green",
        pipColor: "bg-meadow-green",
        techIds: ["postgresql", "mysql"],
        descriptionOverride: databaseDesc,
      },
      {
        id: "attr-uiux",
        label: t.about.profile.attrUiUx,
        accentBorder: "border-pixel-yellow",
        accentText: "text-pixel-yellow",
        pipColor: "bg-pixel-yellow",
        techIds: ["tailwind-css", "threejs", "react-three-fiber", "gsap"],
        descriptionOverride: uiUxDesc,
      },
      {
        id: "attr-problem-solving",
        label: t.about.profile.attrProblemSolving,
        accentBorder: "border-coral-red",
        accentText: "text-coral-red",
        pipColor: "bg-coral-red",
        techIds: ["postman", "git", "pnpm"],
        descriptionOverride: problemSolvingDesc,
      },
    ];
  }, [about, expertise, t, techMap]);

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
      { techId: "threejs", slotLabel: t.about.profile.slotGraphics },
      { techId: "gsap", slotLabel: t.about.profile.slotMotion },
    ],
    [t],
  );

  const [selected, setSelected] = useState<InspectSelection>({
    kind: "attribute",
    id: "attr-frontend",
  });

  const inspectedDetail = useMemo(() => {
    if (selected.kind === "attribute") {
      const attr =
        attributes.find((item) => item.id === selected.id) ?? attributes[0];
      const entries = attr.techIds
        .map((id) => techMap.get(id))
        .filter((item): item is TechnologyEntry => item !== undefined);
      const projectSet = new Set<string>();
      for (const entry of entries) {
        for (const project of entry.relatedProjects) {
          projectSet.add(project);
        }
      }
      return {
        title: attr.label,
        subtitle: t.about.profile.toolsVerified(entries.length),
        description: attr.descriptionOverride ?? "",
        tags: entries.map((e) => e.name),
        projects: Array.from(projectSet),
      };
    }

    const equip =
      equippedItems.find((item) => item.techId === selected.id) ??
      equippedItems[0];
    const tech = techMap.get(equip.techId);
    return {
      title: tech?.name ?? equip.techId,
      subtitle: `${equip.slotLabel} · ${tech?.context ?? ""}`,
      description: tech?.description ?? "",
      tags: [] as string[],
      projects: tech?.relatedProjects ?? [],
    };
  }, [attributes, equippedItems, selected, t, techMap]);

  return (
    <article
      data-reveal
      aria-labelledby="player-profile-title"
      className="mt-4 lg:mt-5 rounded bg-deep-blue border-2 border-turquoise rpg-shadow p-4 sm:p-5 flex flex-col gap-4"
    >
      {/* Profile Identity Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-outline-variant">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-12 h-12 rounded-sm overflow-hidden border-2 border-pixel-yellow bg-midnight-navy shrink-0">
            <Image
              src="/images/about-character-portrait.png"
              alt="Hilmy Putra pixel-art avatar"
              width={48}
              height={48}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label text-label-sm text-pixel-yellow">
                {t.about.profile.sheetLabel}
              </span>
              <span className="px-2 py-0.5 rounded-xs bg-midnight-navy border border-sky-blue/60 font-label text-label-sm text-sky-blue">
                {t.about.profile.classLabel}: {about.sidebar.roleValue}
              </span>
            </div>
            <h3
              id="player-profile-title"
              className="font-display text-display-md text-warm-cream truncate"
            >
              Hilmy Putra
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              {t.about.profile.shortBio}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-0.5 px-3 py-2 rounded-sm bg-midnight-navy/90 border border-meadow-green/60">
          <span className="font-label text-label-sm text-meadow-green">
            {t.about.profile.statusLabel}
          </span>
          <span className="font-body text-body-sm font-medium text-warm-cream">
            {t.about.profile.statusValue}
          </span>
        </div>
      </header>

      {/* Two-Column RPG Sheet: Attributes + Equipped Technology */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Character Attributes (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="font-label text-label-md text-sunset-orange">
              {t.about.profile.attributesHeading}
            </h4>
            <span className="font-body text-xs text-on-surface-variant/85">
              {t.about.profile.attributesBasis}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {attributes.map((attr) => {
              const isSelected =
                selected.kind === "attribute" && selected.id === attr.id;
              const verifiedCount = attr.techIds.filter((id) =>
                techMap.has(id),
              ).length;

              return (
                <button
                  key={attr.id}
                  type="button"
                  aria-pressed={isSelected}
                  onMouseEnter={() =>
                    setSelected({ kind: "attribute", id: attr.id })
                  }
                  onFocus={() =>
                    setSelected({ kind: "attribute", id: attr.id })
                  }
                  onClick={() =>
                    setSelected({ kind: "attribute", id: attr.id })
                  }
                  className={`w-full min-h-11 px-3 py-2 rounded-sm border text-left transition-colors duration-120 cursor-pointer flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
                    isSelected
                      ? `bg-midnight-navy ${attr.accentBorder}`
                      : "bg-midnight-navy/60 border-outline-variant hover:border-turquoise"
                  }`}
                >
                  <span className="font-headline text-body-sm font-semibold text-warm-cream">
                    {attr.label}
                  </span>

                  <span className="flex items-center gap-2 shrink-0">
                    <span
                      className="inline-flex items-center gap-1"
                      aria-hidden="true"
                    >
                      {Array.from({ length: verifiedCount }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`w-2 h-2.5 rounded-[1px] ${attr.pipColor}`}
                        />
                      ))}
                    </span>
                    <span className={`font-label text-label-sm ${attr.accentText}`}>
                      {t.about.profile.toolsVerified(verifiedCount)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Equipped Technology Slots (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="font-label text-label-md text-turquoise">
              {t.about.profile.equippedHeading}
            </h4>
            <span className="font-body text-xs text-on-surface-variant/85">
              {t.about.profile.inspectHint}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-2 xl:grid-cols-3 gap-2">
            {equippedItems.map((item) => {
              const tech = techMap.get(item.techId);
              if (!tech) return null;
              const isSelected =
                selected.kind === "equipment" && selected.id === item.techId;

              return (
                <button
                  key={item.techId}
                  type="button"
                  aria-pressed={isSelected}
                  onMouseEnter={() =>
                    setSelected({ kind: "equipment", id: item.techId })
                  }
                  onFocus={() =>
                    setSelected({ kind: "equipment", id: item.techId })
                  }
                  onClick={() =>
                    setSelected({ kind: "equipment", id: item.techId })
                  }
                  className={`min-h-12 px-2.5 py-2 rounded-sm border text-left transition-colors duration-120 cursor-pointer flex flex-col justify-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
                    isSelected
                      ? "bg-midnight-navy border-pixel-yellow"
                      : "bg-midnight-navy/60 border-outline-variant hover:border-turquoise"
                  }`}
                >
                  <span className="font-label text-[10px] tracking-wider text-sky-blue">
                    {item.slotLabel}
                  </span>
                  <span className="font-headline text-body-sm font-semibold text-warm-cream truncate">
                    {tech.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Inspect Readout */}
      <div
        aria-live="polite"
        className="p-3 rounded-sm bg-midnight-navy/95 border border-outline-variant flex flex-col gap-1.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-headline text-headline-md font-bold text-pixel-yellow">
              {inspectedDetail.title}
            </span>
            <span className="font-label text-label-sm text-turquoise">
              {inspectedDetail.subtitle}
            </span>
          </div>

          {inspectedDetail.projects.length > 0 && (
            <span className="font-label text-label-sm text-on-surface-variant">
              {t.about.profile.verifiedInLabel}:{" "}
              <span className="text-warm-cream">
                {inspectedDetail.projects.join(" · ")}
              </span>
            </span>
          )}
        </div>

        <p className="font-body text-body-sm text-on-surface-variant text-pretty">
          {inspectedDetail.description}
        </p>

        {inspectedDetail.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {inspectedDetail.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-xs bg-deep-blue border border-turquoise/50 font-label text-label-sm text-warm-cream"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
