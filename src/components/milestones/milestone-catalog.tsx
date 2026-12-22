"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { MilestoneEntry } from "@/data/activity";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";

interface MilestoneCatalogProps {
  entries: readonly MilestoneEntry[];
  dialogTitlePrefix: string;
  accentTone?: "turquoise" | "lavender";
}

const cardAccentThemes = [
  {
    border: "border-turquoise/80 hover:border-turquoise",
    accentText: "text-turquoise",
    badgeBg: "bg-turquoise/15 text-turquoise border-turquoise/50",
  },
  {
    border: "border-sunset-orange/80 hover:border-sunset-orange",
    accentText: "text-sunset-orange",
    badgeBg: "bg-sunset-orange/15 text-sunset-orange border-sunset-orange/50",
  },
  {
    border: "border-lavender/80 hover:border-lavender",
    accentText: "text-lavender",
    badgeBg: "bg-lavender/15 text-lavender border-lavender/50",
  },
  {
    border: "border-meadow-green/80 hover:border-meadow-green",
    accentText: "text-meadow-green",
    badgeBg: "bg-meadow-green/15 text-meadow-green border-meadow-green/50",
  },
] as const;

export function MilestoneCatalog({
  entries,
  dialogTitlePrefix,
  accentTone = "turquoise",
}: MilestoneCatalogProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const motionPaused = useGlobalMotionPaused();

  const activeIndex = entries.findIndex((entry) => entry.id === activeId);
  const activeEntry = activeIndex >= 0 ? entries[activeIndex] : null;
  const activeTheme =
    cardAccentThemes[(activeIndex >= 0 ? activeIndex : 0) % cardAccentThemes.length];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!activeId) {
      if (dialog.open) dialog.close();
      return;
    }

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [activeId]);

  function openEntry(id: string, event: MouseEvent<HTMLButtonElement>) {
    triggerRef.current = event.currentTarget;
    setActiveId(id);
  }

  function closeEntry() {
    dialogRef.current?.close();
  }

  function handleDialogClose() {
    setActiveId(null);
    triggerRef.current?.focus();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      closeEntry();
    }
  }

  const transitionClass = motionPaused
    ? "transition-none"
    : "transition-colors duration-120";
  const dialogBorderClass =
    accentTone === "lavender" ? "border-lavender" : "border-turquoise";

  return (
    <>
      <div
        data-reveal-group
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch"
      >
        {entries.map((entry, idx) => {
          const theme = cardAccentThemes[idx % cardAccentThemes.length];
          const hasDetails =
            Boolean(entry.details && entry.details.length > 0) ||
            Boolean(entry.note);

          const cardBody = (
            <>
              <div className="p-4 flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-xs border font-label text-[11px] uppercase ${theme.badgeBg}`}
                  >
                    {entry.category}
                  </span>
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    {entry.period}
                  </span>
                </div>

                <h3
                  className={`font-headline text-headline-lg font-semibold text-warm-cream ${
                    hasDetails ? "group-hover:text-pixel-yellow" : ""
                  } ${transitionClass}`}
                >
                  {entry.title}
                </h3>

                <p className={`font-label text-label-sm ${theme.accentText}`}>
                  {entry.organization}
                </p>

                <p className="font-body text-body-sm text-on-surface-variant line-clamp-3">
                  {entry.summary}
                </p>

                {entry.note && (
                  <p className="font-label text-[11px] text-sunset-orange">
                    {entry.note}
                  </p>
                )}
              </div>

              {hasDetails && (
                <div className="w-full px-4 py-2.5 border-t border-outline-variant flex items-center justify-between gap-2 bg-midnight-navy/35">
                  <span className="font-label text-label-sm text-on-surface-variant group-hover:text-warm-cream">
                    Inspect Details
                  </span>
                  <span
                    aria-hidden="true"
                    className={`font-label text-label-md ${theme.accentText}`}
                  >
                    →
                  </span>
                </div>
              )}
            </>
          );

          return (
            <div key={entry.id} className="flex flex-col">
              {hasDetails ? (
                <button
                  type="button"
                  onClick={(event) => openEntry(entry.id, event)}
                  aria-label={`Inspect ${entry.title} (${entry.organization})`}
                  className={`group flex-1 w-full text-left rounded bg-deep-blue border-2 ${theme.border} rpg-shadow flex flex-col justify-between overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
                >
                  {cardBody}
                </button>
              ) : (
                <article
                  className={`flex-1 w-full rounded bg-deep-blue border-2 ${theme.border} rpg-shadow flex flex-col justify-between overflow-hidden`}
                >
                  {cardBody}
                </article>
              )}
            </div>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        onClose={handleDialogClose}
        onClick={handleBackdropClick}
        aria-labelledby="milestone-dialog-title"
        className={`m-auto w-[calc(100%-1.5rem)] max-w-xl rounded bg-deep-blue border-2 ${dialogBorderClass} text-warm-cream rpg-shadow-lg p-0 backdrop:bg-midnight-navy/80`}
      >
        {activeEntry && (
          <div className="flex max-h-[85dvh] flex-col gap-5 overflow-y-auto p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
              <div className="flex flex-col gap-1">
                <p
                  className={`font-label text-label-sm uppercase ${activeTheme.accentText}`}
                >
                  {dialogTitlePrefix} {activeEntry.index} {"//"}{" "}
                  {activeEntry.category}
                </p>
                <h3
                  id="milestone-dialog-title"
                  className="font-display text-display-md text-warm-cream"
                >
                  {activeEntry.title}
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {activeEntry.organization} · {activeEntry.period}
                </p>
              </div>

              <button
                type="button"
                onClick={closeEntry}
                aria-label="Close details"
                className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-sm border-2 border-outline-variant bg-midnight-navy font-label text-label-md text-warm-cream hover:border-coral-red hover:text-coral-red cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <h4 className="font-label text-label-sm uppercase text-sunset-orange">
                Summary
              </h4>
              <p className="font-body text-body-md text-on-surface-variant">
                {activeEntry.summary}
              </p>
            </div>

            {activeEntry.details && activeEntry.details.length > 0 && (
              <div className="flex flex-col gap-3">
                <h4 className="font-label text-label-sm uppercase text-sunset-orange">
                  Verified Details
                </h4>
                <ul className="flex flex-col gap-2">
                  {activeEntry.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex items-start gap-2.5 rounded-xs border border-outline-variant bg-midnight-navy/70 px-3 py-2 font-body text-body-sm text-warm-cream"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 size-1.5 shrink-0 bg-turquoise"
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeEntry.note && (
              <p className="rounded-xs border border-sunset-orange/60 bg-midnight-navy/70 px-3 py-2 font-label text-label-sm text-sunset-orange">
                {activeEntry.note}
              </p>
            )}

            <div className="flex justify-end border-t border-outline-variant pt-4">
              <button
                type="button"
                onClick={closeEntry}
                className={`inline-flex min-h-11 items-center rounded-sm border-2 border-outline-variant bg-midnight-navy px-4 py-2 font-label text-label-md text-warm-cream hover:border-pixel-yellow cursor-pointer ${transitionClass}`}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
