"use client";

import { useState } from "react";
import type { JourneyEntry, JourneyType } from "@/data/journey";

interface JourneyTimelineProps {
  entries: readonly JourneyEntry[];
}

function markerStyle(type: JourneyType, isSelected: boolean): string {
  if (isSelected) {
    return "border-accent bg-accent";
  }
  switch (type) {
    case "Education":
      return "border-accent bg-ink";
    case "Experience":
      return "border-blue bg-ink";
    case "Exploration":
      return "border-muted bg-ink";
  }
}

export function JourneyTimeline({ entries }: JourneyTimelineProps) {
  const [selectedId, setSelectedId] = useState<string>(entries[0]?.id ?? "");

  const selectedEntry =
    entries.find((entry) => entry.id === selectedId) ?? entries[0] ?? null;

  return (
    <div
      data-reveal
      className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10"
    >
      {/* Vertical editorial timeline */}
      <ol
        aria-label="Education, experience, and exploration timeline"
        className="relative ml-2 flex flex-col gap-4 border-l border-border pl-6 sm:pl-8 lg:col-span-6"
      >
        {entries.map((entry) => {
          const isSelected = selectedEntry?.id === entry.id;
          return (
            <li key={entry.id} className="relative">
              <span
                aria-hidden="true"
                className={`absolute top-6 -left-[calc(1.5rem+5px)] size-2.5 rounded-full border-2 transition-colors duration-200 sm:-left-[calc(2rem+5px)] ${markerStyle(
                  entry.type,
                  isSelected,
                )}`}
              />

              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedId(entry.id)}
                className={`flex min-h-14 w-full flex-col gap-2 border p-5 text-left transition-colors duration-200 ${
                  isSelected
                    ? "border-accent bg-elevated"
                    : "border-border/70 bg-transparent hover:border-border hover:bg-elevated/50"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-caption uppercase text-accent">
                    {entry.index} / {entry.type}
                  </span>
                  <span className="font-mono text-caption text-muted">
                    {entry.period ?? entry.status}
                  </span>
                </div>

                <span className="font-display text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                  {entry.title}
                </span>

                <span className="font-mono text-caption uppercase text-muted">
                  {entry.organization}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Adjacent detail panel */}
      {selectedEntry && (
        <aside
          aria-live="polite"
          aria-label="Selected journey entry details"
          className="flex flex-col justify-between gap-6 border border-border bg-elevated p-6 sm:p-8 lg:col-span-6"
        >
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <span className="font-mono text-caption uppercase text-accent">
                {selectedEntry.index} / {selectedEntry.type}
              </span>
              <span className="font-mono text-caption uppercase text-muted">
                {selectedEntry.period
                  ? `${selectedEntry.period} · ${selectedEntry.status}`
                  : selectedEntry.status}
              </span>
            </div>

            <h3 className="font-display text-card text-foreground">
              {selectedEntry.title}
            </h3>

            <p className="font-mono text-caption uppercase text-muted">
              {selectedEntry.organization}
            </p>

            <p className="pt-1 text-sm leading-relaxed text-foreground/90 sm:text-base">
              {selectedEntry.description}
            </p>
          </div>

          <ul className="divide-y divide-border/70 border-t border-border pt-2">
            {selectedEntry.details.map((detail) => (
              <li
                key={detail}
                className="flex items-start gap-3 py-2.5 text-sm text-muted"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-px w-3 shrink-0 bg-accent/70"
                />
                <span>{detail}</span>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
