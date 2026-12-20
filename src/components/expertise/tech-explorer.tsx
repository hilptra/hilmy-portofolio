"use client";

import { useState } from "react";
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

export function TechExplorer({
  categories,
  allDescription,
}: TechExplorerProps) {
  const allTechnologies: readonly TechnologyEntry[] = categories.flatMap(
    (category) => category.technologies,
  );

  const [activeFilter, setActiveFilter] = useState<FilterId>("all");
  const [selectedTechId, setSelectedTechId] = useState<string>(
    allTechnologies[0]?.id ?? "",
  );

  const activeCategory =
    activeFilter === "all"
      ? null
      : (categories.find((category) => category.id === activeFilter) ?? null);

  const visibleTechnologies = activeCategory
    ? activeCategory.technologies
    : allTechnologies;

  const selectedTech =
    visibleTechnologies.find((tech) => tech.id === selectedTechId) ??
    visibleTechnologies[0] ??
    null;

  function handleFilterSelect(nextFilter: FilterId) {
    setActiveFilter(nextFilter);
    const nextList =
      nextFilter === "all"
        ? allTechnologies
        : (categories.find((category) => category.id === nextFilter)
            ?.technologies ?? []);

    if (
      nextList.length > 0 &&
      !nextList.some((tech) => tech.id === selectedTechId)
    ) {
      setSelectedTechId(nextList[0].id);
    }
  }

  return (
    <div data-reveal className="flex flex-col gap-8">
      {/* Category selector bar */}
      <div className="flex flex-col gap-4 border-y border-border py-6">
        <div
          role="group"
          aria-label="Filter technologies by category"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={activeFilter === "all"}
            onClick={() => handleFilterSelect("all")}
            className={`inline-flex min-h-11 items-center gap-2 rounded-button px-4 font-mono text-caption uppercase transition-colors duration-200 ${
              activeFilter === "all"
                ? "bg-accent text-ink"
                : "border border-border text-muted hover:text-foreground"
            }`}
          >
            <span>All</span>
            <span className="opacity-70">{allTechnologies.length}</span>
          </button>

          {categories.map((category) => {
            const isActive = activeFilter === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleFilterSelect(category.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-button px-4 font-mono text-caption uppercase transition-colors duration-200 ${
                  isActive
                    ? "bg-accent text-ink"
                    : "border border-border text-muted hover:text-foreground"
                }`}
              >
                <span>{category.label}</span>
                <span className="opacity-70">
                  {category.technologies.length}
                </span>
              </button>
            );
          })}
        </div>

        <p className="max-w-[60ch] text-sm text-muted">
          {activeCategory ? activeCategory.description : allDescription}
        </p>
      </div>

      {/* Interactive technology list + detail inspection panel */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-7">
          {visibleTechnologies.map((tech) => {
            const isSelected = selectedTech?.id === tech.id;
            return (
              <li key={tech.id}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedTechId(tech.id)}
                  className={`flex min-h-12 w-full items-center justify-between gap-3 border px-4 py-3 text-left transition-colors duration-200 ${
                    isSelected
                      ? "border-accent bg-elevated text-foreground"
                      : "border-border/70 bg-transparent text-foreground/90 hover:border-border hover:bg-elevated/50"
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium">
                    <span
                      aria-hidden="true"
                      className={`size-1.5 rounded-full transition-colors duration-200 ${
                        isSelected ? "bg-accent" : "bg-border"
                      }`}
                    />
                    {tech.name}
                  </span>
                  <span className="font-mono text-caption text-muted shrink-0">
                    {tech.context}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Detail panel */}
        {selectedTech && (
          <aside
            aria-live="polite"
            aria-label="Selected technology details"
            className="flex flex-col justify-between gap-6 border border-border bg-elevated p-6 sm:p-8 lg:col-span-5"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                <span className="font-mono text-caption uppercase text-accent">
                  {selectedTech.context}
                </span>
                <span className="font-mono text-caption uppercase text-muted">
                  Verified Usage
                </span>
              </div>

              <h3 className="font-display text-card text-foreground">
                {selectedTech.name}
              </h3>

              <p className="text-sm leading-relaxed text-foreground/90 sm:text-base">
                {selectedTech.description}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 border-t border-border pt-4">
              <span className="font-mono text-caption uppercase text-muted">
                Used In
              </span>
              <ul className="flex flex-wrap gap-2">
                {selectedTech.relatedProjects.map((projectName) => (
                  <li
                    key={projectName}
                    className="border border-border bg-background px-3 py-1 font-mono text-caption text-foreground"
                  >
                    {projectName}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
