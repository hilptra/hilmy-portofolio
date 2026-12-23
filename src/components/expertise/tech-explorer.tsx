"use client";

import { useRef, useState } from "react";
import { LivingNpc } from "@/components/pixel-sprites/living-npc";
import { useTranslations } from "@/lib/i18n/use-translations";
import { isGlobalMotionPaused } from "@/lib/motion/global-motion";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";
import type {
  TechCategory,
  TechCategoryId,
  TechnologyEntry,
} from "@/data/expertise";

type FilterId = "all" | TechCategoryId;

interface TechExplorerProps {
  categories: readonly TechCategory[];
  allDescription: string;
}

const categoryStyle: Record<
  TechCategoryId,
  {
    code: string;
    border: string;
    badgeBg: string;
    badgeText: string;
    tabText: string;
  }
> = {
  languages: {
    code: "LG",
    border: "border-sky-blue/60 hover:border-sky-blue",
    badgeBg: "bg-sky-blue/15",
    badgeText: "text-sky-blue",
    tabText: "text-sky-blue",
  },
  frontend: {
    code: "FE",
    border: "border-turquoise/60 hover:border-turquoise",
    badgeBg: "bg-turquoise/15",
    badgeText: "text-turquoise",
    tabText: "text-turquoise",
  },
  backend: {
    code: "BE",
    border: "border-coral-red/60 hover:border-coral-red",
    badgeBg: "bg-coral-red",
    badgeText: "text-midnight-navy",
    tabText: "text-coral-red",
  },
  database: {
    code: "DB",
    border: "border-meadow-green/60 hover:border-meadow-green",
    badgeBg: "bg-meadow-green/15",
    badgeText: "text-meadow-green",
    tabText: "text-meadow-green",
  },
  ecosystem: {
    code: "EC",
    border: "border-lavender/60 hover:border-lavender",
    badgeBg: "bg-lavender",
    badgeText: "text-midnight-navy",
    tabText: "text-lavender",
  },
};

export function TechExplorer({
  categories,
  allDescription,
}: TechExplorerProps) {
  const { t } = useTranslations();
  const indexedTechnologies: readonly (TechnologyEntry & {
    categoryId: TechCategoryId;
    categoryLabel: string;
  })[] = categories.flatMap((category) =>
    category.technologies.map((tech) => ({
      ...tech,
      categoryId: category.id,
      categoryLabel: category.label,
    })),
  );

  const [activeFilter, setActiveFilter] = useState<FilterId>("all");
  const [selectedTechId, setSelectedTechId] = useState<string>(
    indexedTechnologies[0]?.id ?? "",
  );
  const [deadpoolQuip, setDeadpoolQuip] = useState<string | null>(null);
  const [quipIndex, setQuipIndex] = useState<number | null>(null);
  const [deadpoolBubble, setDeadpoolBubble] = useState<{
    text: string;
    key: number;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_ALLOWED_QUERY, () => {
        const trigger = ScrollTrigger.create({
          trigger: "#expertise",
          start: "top 72%",
          once: true,
          onEnter: () => {
            if (isGlobalMotionPaused()) return;
            setDeadpoolBubble((prev) => ({
              text: t.expertise.deadpoolScrollBubble,
              key: (prev?.key ?? 0) + 1,
            }));
          },
        });
        return () => trigger.kill();
      });
    },
    { scope: containerRef },
  );

  const activeCategory =
    activeFilter === "all"
      ? null
      : (categories.find((category) => category.id === activeFilter) ?? null);

  const visibleTechnologies = activeCategory
    ? indexedTechnologies.filter(
        (tech) => tech.categoryId === activeCategory.id,
      )
    : indexedTechnologies;

  const selectedTech =
    visibleTechnologies.find((tech) => tech.id === selectedTechId) ??
    visibleTechnologies[0] ??
    null;

  function handleFilterSelect(nextFilter: FilterId) {
    setActiveFilter(nextFilter);
    const nextList =
      nextFilter === "all"
        ? indexedTechnologies
        : indexedTechnologies.filter((tech) => tech.categoryId === nextFilter);

    if (
      nextList.length > 0 &&
      !nextList.some((tech) => tech.id === selectedTechId)
    ) {
      setSelectedTechId(nextList[0].id);
    }
  }

  function handleSkillSelect(tech: TechnologyEntry) {
    setSelectedTechId(tech.id);
    setQuipIndex(null);
    setDeadpoolQuip(t.expertise.deadpoolInspectQuip(tech.name));
    setDeadpoolBubble((prev) => ({
      text: `${tech.name.toUpperCase()}!`,
      key: (prev?.key ?? 0) + 1,
    }));
  }

  function handleDeadpoolClick() {
    const nextIdx =
      quipIndex === null ? 0 : (quipIndex + 1) % t.expertise.deadpoolQuips.length;
    setQuipIndex(nextIdx);
    setDeadpoolQuip(t.expertise.deadpoolQuips[nextIdx]);
  }

  const displayedQuip =
    quipIndex !== null
      ? (t.expertise.deadpoolQuips[quipIndex] ?? t.expertise.deadpoolDefaultQuip)
      : (deadpoolQuip ?? t.expertise.deadpoolDefaultQuip);

  return (
    <div ref={containerRef} className="flex flex-col">
      {/* Header + Category Filter Tabs */}
      <div
        data-scrub="up"
        className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-lg md:mb-gutter-xl"
      >
        <div className="inline-flex flex-col gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-midnight-navy/85 border border-sky-blue/40 rpg-shadow">
            <h2
              id="expertise-title"
              className="font-display text-display-lg text-warm-cream"
            >
              {t.expertise.sectionTitle}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={t.expertise.categoryTablistAria}
            className="flex md:inline-flex w-full md:w-auto max-w-full items-center md:flex-wrap gap-1.5 md:gap-gutter-xs overflow-x-auto md:overflow-visible px-1.5 py-1 md:p-1 rounded bg-dark-teal border-2 border-turquoise/50 scrollbar:none [&::-webkit-scrollbar]:hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === "all"}
              onClick={() => handleFilterSelect("all")}
              className={`shrink-0 whitespace-nowrap min-h-11 px-3 py-1.5 rounded-sm border font-label text-label-md transition-colors duration-120 cursor-pointer ${
                activeFilter === "all"
                  ? "border-pixel-yellow bg-pixel-yellow text-midnight-navy font-semibold"
                  : "border-outline-variant/40 md:border-transparent bg-midnight-navy/35 md:bg-transparent text-on-surface-variant hover:text-warm-cream"
              }`}
            >
              {t.expertise.allGear(indexedTechnologies.length)}
            </button>

          {categories.map((category) => {
            const isActive = activeFilter === category.id;
            const style = categoryStyle[category.id];
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleFilterSelect(category.id)}
                className={`shrink-0 whitespace-nowrap min-h-11 px-3 py-1.5 rounded-sm border font-label text-label-md transition-colors duration-120 cursor-pointer ${
                  isActive
                    ? "border-pixel-yellow bg-pixel-yellow text-midnight-navy font-semibold"
                    : `border-outline-variant/40 md:border-transparent bg-midnight-navy/35 md:bg-transparent ${style.tabText} hover:text-warm-cream`
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="font-body text-body-md text-on-surface-variant max-w-prose mb-gutter-lg">
        {activeCategory ? activeCategory.description : allDescription}
      </p>

      <div className="grid grid-cols-12 gap-gutter-lg items-start">
        {/* Workshop Tool Pegboard & Inventory Rack (8 cols) */}
        <div
          data-scrub-group
          data-scrub-preset="pegboard"
          className="col-span-12 lg:col-span-8 p-gutter-md rounded bg-deep-blue/80 workshop-pegboard border-2 border-outline-variant rpg-shadow-lg grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-gutter-md"
        >
          {visibleTechnologies.map((tech) => {
            const isSelected = selectedTech?.id === tech.id;
            const style = categoryStyle[tech.categoryId];

            return (
              <button
                key={tech.id}
                type="button"
                data-scrub-item
                aria-pressed={isSelected}
                onClick={() => handleSkillSelect(tech)}
                className={`skill-slot text-left rounded bg-dark-teal border-2 rpg-shadow px-3.5 py-2.5 flex flex-col justify-between gap-1.5 cursor-pointer ${
                  isSelected
                    ? "border-pixel-yellow bg-surface-container-high"
                    : style.border
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-label text-label-sm leading-snug text-on-surface-variant">
                    {tech.context}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded-xs font-label text-label-sm shrink-0 ${style.badgeBg} ${style.badgeText}`}
                  >
                    {style.code}
                  </span>
                </div>
                <span className="font-headline text-headline-md font-semibold text-warm-cream">
                  {tech.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Item Lore Inspector (4 cols, Warm Cream RPG Panel) + Living Deadpool NPC */}
        {selectedTech && (
          <aside
            aria-live="polite"
            aria-label={t.expertise.selectedDetailsAria}
            className="relative col-span-12 lg:col-span-4 lg:sticky lg:top-[max(9.5rem,calc(50vh-10.5rem))] mt-16 sm:mt-20 lg:mt-0 rounded bg-warm-cream text-midnight-navy border-2 border-sunset-orange rpg-shadow-lg p-gutter-lg flex flex-col gap-gutter-md"
          >
            {/* Living NPC Ledge: Deadpool roaming along the top of the inspector */}
            <div
              id="skills-npc-stage"
              className="pointer-events-none absolute -top-14 inset-x-3 h-14 z-20"
            >
              <LivingNpc
                id="npc-deadpool"
                hero="deadpool"
                initialState="idle"
                startX={20}
                dir={1}
                speed={32}
                frameMs={260}
                actionDelay={3500}
                specialDuration={1100}
                hoverText={t.expertise.deadpoolHover}
                specialText={t.expertise.deadpoolSpecial}
                particleColors={["#E53E3E", "#FFF4DC", "#CBD5E0"]}
                particleCount={6}
                particleSpreadY={-20}
                cursorContainerRef={containerRef}
                externalBubble={deadpoolBubble}
                onSpecialClick={handleDeadpoolClick}
                ariaLabel={t.expertise.deadpoolAria}
                bubbleClassName="border-coral-red text-warm-cream"
                spriteClassName="w-14 h-14"
                className="bottom-0 left-4 flex items-end"
              />
            </div>

            <div data-scrub="right" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-deep-blue/20">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="w-2.5 h-2.5 rounded-xs bg-coral-red"
                  aria-hidden="true"
                />
                <span className="font-label text-label-sm text-deep-blue">
                  {t.expertise.itemInspectorLabel}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-xs bg-deep-blue font-label text-label-sm text-pixel-yellow">
                {selectedTech.categoryLabel}
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-display text-display-md text-midnight-navy">
                {selectedTech.name}
              </h3>
              <span className="font-label text-label-md text-dark-teal">
                {t.expertise.rolePrefix} {selectedTech.context}
              </span>
            </div>

            <p className="font-body text-body-md text-deep-blue text-pretty">
              {selectedTech.description}
            </p>

            <div className="pt-gutter-sm border-t border-deep-blue/20 flex flex-col gap-2">
              <span
                id="deadpool-quip"
                className="font-label text-label-sm text-deep-blue"
              >
                {displayedQuip}
              </span>
              <span className="font-label text-label-sm text-deep-blue">
                {t.expertise.usedInProjects}
              </span>
              <ul className="flex flex-wrap gap-1.5">
                {selectedTech.relatedProjects.map((projectName) => (
                  <li
                    key={projectName}
                    className="px-2 py-0.5 rounded-xs bg-deep-blue text-warm-cream font-label text-label-sm"
                  >
                    {projectName}
                  </li>
                ))}
              </ul>
            </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
