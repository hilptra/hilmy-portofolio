"use client";

import { useEffect, useState } from "react";
import { TechLogo } from "@/components/expertise/tech-logo";
import {
  ProMotionScope,
  jumpToProProject,
  scheduleProScrollRefresh,
  setHighlightedProProject,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";
import { ProScrambleText } from "@/components/professional/typography/pro-scramble-text";
import type { TechCategoryId, TechnologyEntry } from "@/data/expertise";
import {
  getProfessionalProjects,
  getProfessionalSkills,
} from "@/data/professional/shared";
import { getProfessionalUi } from "@/data/professional/ui";
import { useLocale } from "@/lib/i18n/locale-store";

export function ProSkills() {
  const locale = useLocale();
  const ui = getProfessionalUi(locale);
  const skills = getProfessionalSkills(locale);
  const projects = getProfessionalProjects(locale);
  const motionDisabled = useProMotionDisabled();

  const [selectedCategory, setSelectedCategory] = useState<
    "all" | TechCategoryId
  >("all");
  const [filterChangeCount, setFilterChangeCount] = useState(0);
  const [selectedTechId, setSelectedTechId] = useState<string | null>(null);

  useEffect(() => {
    return scheduleProScrollRefresh();
  }, [selectedCategory, selectedTechId]);

  const transitionClass = motionPausedClass(motionDisabled);

  function handleSelectCategory(next: "all" | TechCategoryId) {
    if (next === selectedCategory) return;
    setSelectedCategory(next);
    setFilterChangeCount((c) => c + 1);
  }

  const totalTools = skills.categories.reduce(
    (sum, category) => sum + category.technologies.length,
    0,
  );

  const visibleCategories =
    selectedCategory === "all"
      ? skills.categories
      : skills.categories.filter((category) => category.id === selectedCategory);

  const allTechnologies = skills.categories.flatMap(
    (category) => category.technologies,
  );

  const selectedTech: TechnologyEntry | null =
    allTechnologies.find((tech) => tech.id === selectedTechId) ?? null;

  const connectedProjects = selectedTech
    ? selectedTech.relatedProjects
        .map((name) => projects.find((p) => p.title === name))
        .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
    : [];

  const isSingleCategoryView = selectedCategory !== "all";

  function handleSelectTech(tech: TechnologyEntry) {
    const nextId = selectedTechId === tech.id ? null : tech.id;
    setSelectedTechId(nextId);

    if (!nextId) {
      setHighlightedProProject(null);
      return;
    }

    const firstMatched = tech.relatedProjects
      .map((name) => projects.find((p) => p.title === name))
      .find(Boolean);
    setHighlightedProProject(firstMatched ? firstMatched.slug : null);
  }

  return (
    <section
      id="skills"
      aria-labelledby="pro-skills-title"
      className="border-b border-[var(--pro-hairline)] bg-[var(--pro-near-black)] text-[var(--pro-ivory)]"
    >
      <ProMotionScope>
        <div className="pro-container pro-section-pad flex flex-col gap-10 lg:gap-14">
          {/* Editorial Section Header */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <ProScrambleText
                id="skills-eyebrow"
                text={`04 / ${ui.skills.eyebrow}`}
                className="pro-kicker text-[var(--pro-signal)] inline-block tabular-nums"
              />
              <span
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pro-lime)] tabular-nums"
                data-pro-blur
              >
                {ui.skills.categoriesCountLabel(
                  skills.categories.length,
                  totalTools,
                )}
              </span>
            </div>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <h2
                key={`skills-title-${locale}`}
                id="pro-skills-title"
                data-pro-mask
                className="pro-display-section text-[var(--pro-ivory)]"
              >
                {ui.skills.title}
              </h2>

              <p
                data-pro-blur
                className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)] max-w-md"
              >
                {ui.skills.subtitle}
              </p>
            </div>

            <div
              data-pro-line
              aria-hidden="true"
              className="mt-2 h-px w-full bg-[var(--pro-hairline-strong)]"
            />
          </div>

          {/* Editorial Category Index Filter */}
          <div
            role="group"
            data-pro-reveal
            aria-label={ui.skills.filterAriaLabel}
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => handleSelectCategory("all")}
              aria-pressed={selectedCategory === "all"}
              className={`inline-flex min-h-11 lg:min-h-10 items-center gap-2 border px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] cursor-pointer ${transitionClass} ${
                selectedCategory === "all"
                  ? "border-[var(--pro-lime)] bg-[var(--pro-lime)] text-[var(--pro-near-black)]"
                  : "border-[var(--pro-hairline-strong)] text-[var(--pro-ivory-muted)] hover:border-[var(--pro-ivory)] hover:text-[var(--pro-ivory)]"
              }`}
            >
              <span>{ui.skills.allCategoriesLabel}</span>
              <span className="tabular-nums opacity-80">{totalTools}</span>
            </button>

            {skills.categories.map((category, idx) => {
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSelectCategory(category.id)}
                  aria-pressed={isSelected}
                  className={`inline-flex min-h-11 lg:min-h-10 items-center gap-2 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] cursor-pointer ${transitionClass} ${
                    isSelected
                      ? "border-[var(--pro-signal)] bg-[var(--pro-signal)] text-[var(--pro-near-black)] font-semibold"
                      : "border-[var(--pro-hairline)] text-[var(--pro-ivory-muted)] hover:border-[var(--pro-hairline-strong)] hover:text-[var(--pro-ivory)]"
                  }`}
                >
                  <span
                    className={`tabular-nums ${
                      isSelected
                        ? "text-[var(--pro-near-black)]"
                        : "text-[var(--pro-ivory-subtle)]"
                    }`}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{category.label}</span>
                </button>
              );
            })}
          </div>

          {/* Skills -> Projects Interactive Connection Strip */}
          {selectedTech && (
            <div
              key={selectedTech.id}
              role="region"
              aria-label={`${ui.skills.selectedToolLabel}: ${selectedTech.name}`}
              className={`border border-[var(--pro-lime)]/50 bg-[var(--pro-surface-1)] p-5 sm:p-6 flex flex-col gap-4 ${
                motionDisabled ? "" : "pro-panel-enter"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--pro-hairline)] pb-4">
                <div className="flex items-center gap-3">
                  <TechLogo
                    id={selectedTech.id}
                    name={selectedTech.name}
                    tone="professional"
                    className="size-6 shrink-0"
                  />
                  <div>
                    <span className="pro-kicker text-[var(--pro-lime)]">
                      {ui.skills.selectedToolLabel} · {selectedTech.context}
                    </span>
                    <h3 className="font-sans text-xl font-bold text-[var(--pro-ivory)]">
                      {selectedTech.name}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedTechId(null);
                    setHighlightedProProject(null);
                  }}
                  className={`inline-flex min-h-11 lg:min-h-9 items-center border border-[var(--pro-hairline-strong)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--pro-ivory-muted)] hover:border-[var(--pro-signal)] hover:text-[var(--pro-signal)] cursor-pointer ${transitionClass}`}
                >
                  {ui.skills.clearSelectionLabel} ✕
                </button>
              </div>

              <p className="font-sans text-sm leading-relaxed text-[var(--pro-ivory-muted)] max-w-2xl">
                {selectedTech.description}
              </p>

              <div className="flex flex-col gap-2.5">
                <span className="pro-kicker text-[var(--pro-signal)]">
                  {ui.skills.usedInProjectsLabel}
                </span>

                {connectedProjects.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-3">
                    {connectedProjects.map((project) => (
                      <button
                        key={project.slug}
                        type="button"
                        onClick={() =>
                          jumpToProProject(project.slug, motionDisabled)
                        }
                        className={`pro-arrow-link inline-flex min-h-11 lg:min-h-10 items-center gap-2.5 border border-[var(--pro-hairline-strong)] bg-[var(--pro-near-black)] px-4 py-2 font-mono text-xs text-[var(--pro-ivory)] hover:border-[var(--pro-lime)] hover:text-[var(--pro-lime)] cursor-pointer ${transitionClass}`}
                      >
                        <span className="text-[var(--pro-signal)] font-semibold tabular-nums">
                          {project.index}
                        </span>
                        <span className="font-sans font-semibold">
                          {project.title}
                        </span>
                        <span
                          aria-hidden="true"
                          className="pro-arrow-n text-[var(--pro-lime)]"
                        >
                          ↑
                        </span>
                        <span className="text-[var(--pro-lime)]">
                          {ui.skills.openProjectCta}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="font-mono text-xs text-[var(--pro-ivory-subtle)]">
                    {ui.skills.workflowToolNote}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Numbered Editorial Category Rows */}
          <ol
            key={`${selectedCategory}-${filterChangeCount}`}
            data-pro-stagger={filterChangeCount === 0 ? true : undefined}
            className={`flex flex-col border-t border-[var(--pro-hairline)] ${
              filterChangeCount > 0 && !motionDisabled ? "pro-panel-enter" : ""
            }`}
          >
            {visibleCategories.map((category) => {
              const originalIndex =
                skills.categories.findIndex((c) => c.id === category.id) + 1;
              const indexLabel = String(originalIndex).padStart(2, "0");

              return (
                <li
                  key={category.id}
                  data-pro-stagger-item={filterChangeCount === 0 ? true : undefined}
                  className="border-b border-[var(--pro-hairline)] py-7 sm:py-9 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10 items-start"
                >
                  {/* Left: Numbered Category Index & Summary */}
                  <div className="lg:col-span-4 flex flex-col gap-2">
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          originalIndex % 2 === 1
                            ? "text-[var(--pro-lime)]"
                            : "text-[var(--pro-signal)]"
                        }`}
                      >
                        {indexLabel}
                      </span>
                      <h3 className="font-sans text-lg sm:text-xl font-bold tracking-tight text-[var(--pro-ivory)]">
                        {category.label}
                      </h3>
                      <span className="ml-auto font-mono text-xs text-[var(--pro-ivory-subtle)] tabular-nums">
                        ({category.technologies.length})
                      </span>
                    </div>

                    <p className="font-sans text-xs sm:text-sm leading-relaxed text-[var(--pro-ivory-subtle)] max-w-sm">
                      {category.description}
                    </p>
                  </div>

                  {/* Right: Selectable Typographic Technical Roster */}
                  <ul className="lg:col-span-8 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
                    {category.technologies.map((tech) => {
                      const isTechSelected = selectedTechId === tech.id;
                      return (
                        <li key={tech.id}>
                          <button
                            type="button"
                            aria-pressed={isTechSelected}
                            onClick={() => handleSelectTech(tech)}
                            className={`group w-full min-h-11 lg:min-h-0 text-left flex flex-col gap-1.5 border-l pl-3.5 py-1.5 lg:py-1 cursor-pointer ${transitionClass} ${
                              isTechSelected
                                ? "border-l-2 border-l-[var(--pro-lime)] bg-[var(--pro-surface-1)]/70"
                                : "border-l-[var(--pro-hairline)] hover:border-l-[var(--pro-signal)] hover:bg-[var(--pro-surface-1)]/35"
                            }`}
                          >
                            <div
                              className={`flex items-center gap-2.5 ${
                                motionDisabled
                                  ? ""
                                  : "transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                              }`}
                            >
                              <TechLogo
                                id={tech.id}
                                name={tech.name}
                                tone="professional"
                                className="size-4 shrink-0"
                              />
                              <span
                                className={`font-sans text-sm sm:text-base font-semibold ${
                                  isTechSelected
                                    ? "text-[var(--pro-lime)]"
                                    : "text-[var(--pro-ivory)] group-hover:text-[var(--pro-lime)]/90"
                                }`}
                              >
                                {tech.name}
                              </span>
                            </div>

                            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--pro-ivory-subtle)]">
                              {tech.context}
                            </span>

                            {isSingleCategoryView && (
                              <p className="font-sans text-xs leading-relaxed text-[var(--pro-ivory-muted)] pt-0.5">
                                {tech.description}
                              </p>
                            )}

                            {tech.relatedProjects.length > 0 && (
                              <p className="font-mono text-[11px] text-[var(--pro-lime)]/90">
                                {ui.skills.relatedProjectsLabel}:{" "}
                                {tech.relatedProjects.join(", ")}
                              </p>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>
        </div>
      </ProMotionScope>
    </section>
  );
}

function motionPausedClass(motionDisabled: boolean): string {
  return motionDisabled
    ? "transition-none"
    : "transition-[color,background-color,border-color,opacity] duration-150 ease-out";
}
