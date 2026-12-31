"use client";

import { memo, useCallback, useMemo, useRef, useState } from "react";
import { LivingNpc } from "@/components/pixel-sprites/living-npc";
import { useRpgTilt } from "@/components/rpg/motion/use-rpg-tilt";
import { RealmLandmarkBadge } from "@/components/rpg/realm-landmark-badge";
import { useTranslations } from "@/lib/i18n/use-translations";
import { isGlobalMotionPaused } from "@/lib/motion/global-motion";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";
import type {
  TechCategory,
  TechCategoryId,
  TechnologyEntry,
} from "@/data/expertise";
import { TechLogo } from "./tech-logo";
import { RpgTextMaskReveal } from "@/components/rpg/typography/rpg-text-mask-reveal";
import { RpgBlurReveal } from "@/components/rpg/typography/rpg-blur-reveal";

type FilterId = "all" | TechCategoryId;

interface TechExplorerProps {
  categories: readonly TechCategory[];
  allDescription: string;
}

interface IndexedTechnology extends TechnologyEntry {
  categoryId: TechCategoryId;
  categoryLabel: string;
}

const categoryStyle: Record<
  TechCategoryId,
  {
    border: string;
    tabText: string;
  }
> = {
  languages: {
    border: "border-sky-blue/60 hover:border-sky-blue",
    tabText: "text-sky-blue",
  },
  frontend: {
    border: "border-turquoise/60 hover:border-turquoise",
    tabText: "text-turquoise",
  },
  backend: {
    border: "border-coral-red/60 hover:border-coral-red",
    tabText: "text-coral-red",
  },
  database: {
    border: "border-meadow-green/60 hover:border-meadow-green",
    tabText: "text-meadow-green",
  },
  ecosystem: {
    border: "border-lavender/60 hover:border-lavender",
    tabText: "text-lavender",
  },
  "local-env": {
    border: "border-sunset-orange/60 hover:border-sunset-orange",
    tabText: "text-sunset-orange",
  },
  "dev-apps": {
    border: "border-sky-blue/60 hover:border-sky-blue",
    tabText: "text-sky-blue",
  },
  "ai-tools": {
    border: "border-turquoise/60 hover:border-turquoise",
    tabText: "text-turquoise",
  },
  design: {
    border: "border-candy-pink/60 hover:border-candy-pink",
    tabText: "text-candy-pink",
  },
};

interface TechInventoryCardProps {
  tech: IndexedTechnology;
  isSelected: boolean;
  borderClass: string;
  onSelect: (tech: IndexedTechnology) => void;
}

const TechInventoryCard = memo(function TechInventoryCard({
  tech,
  isSelected,
  borderClass,
  onSelect,
}: TechInventoryCardProps) {
  const btnRef = useRef<HTMLButtonElement>(null);

  useRpgTilt(btnRef, {
    maxTilt: 7.5,
    perspective: 500,
    hoverScale: 1.02,
    smoothing: 0.22,
  });

  return (
    <div data-scrub-item className="snap-start sm:snap-none flex">
      <button
        ref={btnRef}
        type="button"
        data-pixel-frame
        aria-pressed={isSelected}
        onClick={() => onSelect(tech)}
        className={`skill-slot w-full text-left rounded bg-dark-teal border-2 rpg-shadow rpg-tilt-card rpg-tilt-card-compact px-2.5 py-1.5 sm:py-2 min-h-11 sm:min-h-12 flex items-center gap-2 sm:gap-2.5 cursor-pointer transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
          isSelected
            ? "border-pixel-yellow bg-surface-container-high"
            : borderClass
        }`}
      >
        <span aria-hidden="true" className="rpg-tilt-highlight z-0!" />
        <TechLogo id={tech.id} name={tech.name} className="relative z-1 size-6" />
        <span className="relative z-1 font-body text-label-md font-semibold text-warm-cream leading-tight line-clamp-2">
          {tech.name}
        </span>
      </button>
    </div>
  );
});

export function TechExplorer({
  categories,
  allDescription,
}: TechExplorerProps) {
  const { t } = useTranslations();

  const indexedTechnologies = useMemo<readonly IndexedTechnology[]>(
    () =>
      categories.flatMap((category) =>
        category.technologies.map((tech) => ({
          ...tech,
          categoryId: category.id,
          categoryLabel: category.label,
        })),
      ),
    [categories],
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
  const inspectorRef = useRef<HTMLElement>(null);

  useRpgTilt(inspectorRef, {
    maxTilt: 3.2,
    perspective: 1020,
    hoverScale: 1.006,
    smoothing: 0.15,
  });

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

  const visibleTechnologies = useMemo(
    () =>
      activeCategory
        ? indexedTechnologies.filter(
            (tech) => tech.categoryId === activeCategory.id,
          )
        : indexedTechnologies,
    [activeCategory, indexedTechnologies],
  );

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

  const handleSkillSelect = useCallback(
    (tech: IndexedTechnology) => {
      setSelectedTechId(tech.id);
      setQuipIndex(null);
      setDeadpoolQuip(t.expertise.deadpoolInspectQuip(tech.name));
      setDeadpoolBubble((prev) => ({
        text: `${tech.name.toUpperCase()}!`,
        key: (prev?.key ?? 0) + 1,
      }));
    },
    [t.expertise],
  );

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
      {/* Header + Compact Category Filter Chips */}
      <div
        data-scrub="up"
        className="flex flex-col gap-2 sm:gap-gutter-md mb-2.5 sm:mb-gutter-md"
      >
        <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-gutter-md">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex flex-col gap-gutter-xs px-3 py-1.5 sm:px-gutter-md sm:py-gutter-sm rounded bg-midnight-navy/85 border border-sky-blue/40 rpg-shadow">
              <h2
                id="expertise-title"
                className="font-display text-display-lg text-warm-cream"
              >
                <RpgTextMaskReveal>{t.expertise.sectionTitle}</RpgTextMaskReveal>
              </h2>
            </div>
            <RealmLandmarkBadge
              sectionId="expertise"
              accent="sky-blue"
              className="hidden sm:inline-flex"
            />
          </div>

          <p className="hidden sm:block font-body text-body-md text-on-surface-variant max-w-prose">
            <RpgBlurReveal>
              {activeCategory ? activeCategory.description : allDescription}
            </RpgBlurReveal>
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t.expertise.categoryTablistAria}
          className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto sm:overflow-visible p-1 sm:p-1.5 rounded bg-dark-teal border-2 border-turquoise/50 [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === "all"}
            onClick={() => handleFilterSelect("all")}
            className={`shrink-0 whitespace-nowrap min-h-11 lg:min-h-10 px-2.5 py-1 rounded-sm border font-label text-label-sm transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
              activeFilter === "all"
                ? "border-pixel-yellow bg-pixel-yellow text-midnight-navy font-semibold"
                : "border-outline-variant/40 bg-midnight-navy/40 text-on-surface-variant hover:text-warm-cream"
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
                className={`shrink-0 whitespace-nowrap min-h-11 lg:min-h-10 px-2.5 py-1 rounded-sm border font-label text-label-sm transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
                  isActive
                    ? "border-pixel-yellow bg-pixel-yellow text-midnight-navy font-semibold"
                    : `border-outline-variant/40 bg-midnight-navy/40 ${style.tabText} hover:text-warm-cream`
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-2.5 sm:gap-gutter-lg items-start">
        {/* Compact Workshop Tool Pegboard & Inventory Rack (4-row horizontal scroll on mobile, multi-col grid on sm+) */}
        <div
          data-scrub-group
          data-scrub-preset="pegboard"
          className="col-span-12 lg:col-span-8 p-2 sm:p-gutter-md rounded bg-deep-blue/80 workshop-pegboard border-2 border-outline-variant rpg-shadow-lg grid grid-rows-4 grid-flow-col auto-cols-[minmax(9.25rem,44%)] overflow-x-auto snap-x snap-mandatory sm:grid-rows-none sm:grid-flow-row sm:auto-cols-auto sm:overflow-visible sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-1.5 sm:gap-2.5 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-turquoise/50"
        >
          {visibleTechnologies.map((tech) => (
            <TechInventoryCard
              key={tech.id}
              tech={tech}
              isSelected={selectedTech?.id === tech.id}
              borderClass={categoryStyle[tech.categoryId].border}
              onSelect={handleSkillSelect}
            />
          ))}
        </div>

        {/* Selected Item Lore Inspector (4 cols, Warm Cream RPG Panel) + Living Deadpool NPC */}
        {selectedTech && (
          <aside
            ref={inspectorRef}
            data-pixel-frame
            aria-live="polite"
            aria-label={t.expertise.selectedDetailsAria}
            className="col-span-12 lg:col-span-4 lg:sticky lg:top-[max(8rem,calc(50vh-10.5rem))] mt-16 sm:mt-20 lg:mt-0 rounded bg-warm-cream text-midnight-navy border-2 border-sunset-orange rpg-shadow-lg rpg-tilt-card rpg-tilt-card-light p-gutter-lg flex flex-col gap-gutter-md"
          >
            <span aria-hidden="true" className="rpg-tilt-highlight z-0!" />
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

            <div
              data-scrub="right"
              className="relative z-1 flex flex-col gap-gutter-md"
            >
              <div className="flex items-center justify-between gap-2 pb-gutter-sm border-b border-deep-blue/20">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs bg-coral-red shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-sm text-deep-blue truncate">
                    {t.expertise.itemInspectorLabel}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-xs bg-deep-blue font-label text-label-sm text-pixel-yellow shrink-0">
                  {selectedTech.categoryLabel}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-deep-blue border-2 border-midnight-navy/25 p-1.5 text-warm-cream">
                  <TechLogo
                    id={selectedTech.id}
                    name={selectedTech.name}
                    className="size-7"
                  />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <h3 className="font-display text-display-md text-midnight-navy leading-tight">
                    {selectedTech.name}
                  </h3>
                  <span className="font-label text-label-md text-dark-teal">
                    {t.expertise.rolePrefix} {selectedTech.context}
                  </span>
                </div>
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

                {selectedTech.relatedProjects.length > 0 && (
                  <>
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
                  </>
                )}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
