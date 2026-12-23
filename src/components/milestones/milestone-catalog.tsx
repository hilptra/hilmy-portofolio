"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { MilestoneEntry } from "@/data/activity";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";

interface MilestoneCatalogProps {
  entries: readonly MilestoneEntry[];
  dialogTitlePrefix: string;
  accentTone?: "turquoise" | "lavender";
  scrubPreset?: "collection" | "archive";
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
  scrubPreset = "collection",
}: MilestoneCatalogProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const motionPaused = useGlobalMotionPaused();
  const { t } = useTranslations();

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
        data-scrub-group
        data-scrub-preset={scrubPreset}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch"
      >
        {entries.map((entry, idx) => {
          const theme = cardAccentThemes[idx % cardAccentThemes.length];
          const hasDetails =
            Boolean(entry.details && entry.details.length > 0) ||
            Boolean(entry.note);

          const cardContent = (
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
          );

          return (
            <div key={entry.id} data-scrub-item className="flex flex-col">
              <article
                className={`group flex-1 w-full rounded bg-deep-blue border-2 ${theme.border} rpg-shadow flex flex-col justify-between overflow-hidden ${transitionClass}`}
              >
                {hasDetails ? (
                  <button
                    type="button"
                    onClick={(event) => openEntry(entry.id, event)}
                    aria-label={t.milestones.inspectCardAria(
                      entry.title,
                      entry.organization,
                    )}
                    className="w-full flex-1 flex flex-col justify-start text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pixel-yellow"
                  >
                    {cardContent}
                  </button>
                ) : (
                  cardContent
                )}

                {(hasDetails || entry.linkUrl) && (
                  <div className="w-full px-4 py-2 border-t border-outline-variant flex items-center justify-between gap-2 bg-midnight-navy/35">
                    {hasDetails && (
                      <button
                        type="button"
                        onClick={(event) => openEntry(entry.id, event)}
                        className={`inline-flex min-h-11 items-center gap-1.5 rounded-xs font-label text-label-sm text-on-surface-variant hover:text-warm-cream cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
                          entry.linkUrl ? "" : "w-full justify-between"
                        } ${transitionClass}`}
                      >
                        <span>{t.common.inspectDetails}</span>
                        <span
                          aria-hidden="true"
                          className={`font-label text-label-md ${theme.accentText}`}
                        >
                          →
                        </span>
                      </button>
                    )}

                    {entry.linkUrl && (
                      <a
                        href={entry.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t.milestones.openLinkAria(
                          entry.linkLabel ?? t.common.inspectDetails,
                          entry.title,
                        )}
                        className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xs border border-turquoise/75 bg-midnight-navy px-2.5 py-1 font-label text-[11px] font-semibold text-turquoise hover:bg-turquoise hover:text-midnight-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
                      >
                        <span>{entry.linkLabel ?? "View Link"}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                )}
              </article>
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
                aria-label={t.milestones.closeModalAria}
                className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-sm border-2 border-outline-variant bg-midnight-navy font-label text-label-md text-warm-cream hover:border-coral-red hover:text-coral-red cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
              >
                ✕
              </button>
            </div>

            {(activeEntry.credentialId || activeEntry.expiresAt) && (
              <dl className="grid grid-cols-1 gap-3 border-b border-outline-variant pb-4 sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="font-label text-label-sm uppercase text-turquoise">
                    {t.milestones.issuerLabel}
                  </dt>
                  <dd className="font-body text-body-sm text-warm-cream">
                    {activeEntry.organization}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="font-label text-label-sm uppercase text-turquoise">
                    {t.milestones.issuedLabel}
                  </dt>
                  <dd className="font-body text-body-sm text-warm-cream">
                    {activeEntry.period}
                    {activeEntry.expiresAt
                      ? ` · ${t.milestones.expiresPrefix} ${activeEntry.expiresAt}`
                      : ""}
                  </dd>
                </div>
                {activeEntry.credentialId && (
                  <div className="flex flex-col gap-0.5 sm:col-span-2">
                    <dt className="font-label text-label-sm uppercase text-turquoise">
                      {t.milestones.credentialIdLabel}
                    </dt>
                    <dd className="font-label text-label-sm text-pixel-yellow break-all">
                      {activeEntry.credentialId}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            <div className="flex flex-col gap-2">
              <h4 className="font-label text-label-sm uppercase text-sunset-orange">
                {t.milestones.summaryLabel}
              </h4>
              <p className="font-body text-body-md text-on-surface-variant">
                {activeEntry.summary}
              </p>
            </div>

            {activeEntry.skills && activeEntry.skills.length > 0 && (
              <div className="flex flex-col gap-2">
                <h4 className="font-label text-label-sm uppercase text-sunset-orange">
                  {t.milestones.skillsLabel}
                </h4>
                <ul className="flex flex-wrap gap-2">
                  {activeEntry.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-xs border border-sky-blue/50 bg-midnight-navy px-2.5 py-1 font-label text-label-sm text-sky-blue"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeEntry.details && activeEntry.details.length > 0 && (
              <div className="flex flex-col gap-3">
                <h4 className="font-label text-label-sm uppercase text-sunset-orange">
                  {t.milestones.verifiedDetailsLabel}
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

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant pt-4">
              {activeEntry.linkUrl ? (
                <a
                  href={activeEntry.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-11 items-center gap-2 rounded-sm bg-pixel-yellow px-4 py-2 font-label text-label-md font-semibold text-midnight-navy border-2 border-warm-cream rpg-shadow rpg-btn-press hover:bg-sunset-orange ${transitionClass}`}
                >
                  <span>{activeEntry.linkLabel ?? "View Link"}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={closeEntry}
                className={`inline-flex min-h-11 items-center rounded-sm border-2 border-outline-variant bg-midnight-navy px-4 py-2 font-label text-label-md text-warm-cream hover:border-pixel-yellow cursor-pointer ${transitionClass}`}
              >
                {t.common.close}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
