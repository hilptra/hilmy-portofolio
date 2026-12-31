"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  useIsRealmActive,
  useRpgExplorationActions,
} from "@/components/rpg/rpg-exploration-provider";
import { useIsSectionDiscovered } from "@/lib/rpg/exploration-store";
import { getWorldLocations } from "@/data/i18n/rpg-content";
import type { SectionId } from "@/data/navigation";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { RpgScrambleText } from "@/components/rpg/typography/rpg-scramble-text";

type AccentTone =
  | "turquoise"
  | "pixel-yellow"
  | "sunset-orange"
  | "lavender"
  | "sky-blue";

interface RealmLandmarkBadgeProps {
  sectionId: SectionId;
  accent?: AccentTone;
  className?: string;
}

const TONE_CLASSES: Record<
  AccentTone,
  { border: string; text: string; badgeBorder: string }
> = {
  turquoise: {
    border: "border-turquoise/65 hover:border-turquoise",
    text: "text-turquoise",
    badgeBorder: "border-turquoise",
  },
  "pixel-yellow": {
    border: "border-pixel-yellow/65 hover:border-pixel-yellow",
    text: "text-pixel-yellow",
    badgeBorder: "border-pixel-yellow",
  },
  "sunset-orange": {
    border: "border-sunset-orange/65 hover:border-sunset-orange",
    text: "text-sunset-orange",
    badgeBorder: "border-sunset-orange",
  },
  lavender: {
    border: "border-lavender/65 hover:border-lavender",
    text: "text-lavender",
    badgeBorder: "border-lavender",
  },
  "sky-blue": {
    border: "border-sky-blue/65 hover:border-sky-blue",
    text: "text-sky-blue",
    badgeBorder: "border-sky-blue",
  },
};

/**
 * Interactive environmental realm landmark trigger embedded inside each realm header.
 * Reveals the realm's lore coordinates, guardians, discovery state, and a direct
 * shortcut into the interactive World Map Archipelago.
 */
export function RealmLandmarkBadge({
  sectionId,
  accent = "turquoise",
  className = "",
}: RealmLandmarkBadgeProps) {
  const { openWorldMap } = useRpgExplorationActions();
  const isCurrent = useIsRealmActive(sectionId);
  const isDiscovered = useIsSectionDiscovered(sectionId);
  const { locale, t } = useTranslations();
  const motionPaused = useGlobalMotionPaused();
  const [open, setOpen] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const location = useMemo(
    () =>
      getWorldLocations(locale).find((entry) => entry.id === sectionId) ?? null,
    [locale, sectionId],
  );

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    function onPointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  if (!location) return null;

  const tone = TONE_CLASSES[accent];

  return (
    <div ref={wrapperRef} className={`relative inline-flex ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t.rpg.landmarkAria(location.code, location.name)}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex min-h-12 lg:min-h-8 items-center gap-1.5 rounded-xs border bg-midnight-navy/90 px-2.5 py-1 font-label text-[11px] font-semibold uppercase tracking-wide cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
          motionPaused ? "transition-none" : "transition-colors duration-120"
        } ${tone.border} ${tone.text}`}
      >
        <span
          aria-hidden="true"
          className={`inline-block size-1.5 shrink-0 ${
            isCurrent
              ? "bg-pixel-yellow"
              : isDiscovered
                ? "bg-meadow-green"
                : "bg-outline"
          }`}
        />
        <RpgScrambleText
          id={`landmark-${sectionId}`}
          text={`${t.rpg.currentRealmPrefix} ${location.code} · ${location.name}`}
        />
        <span aria-hidden="true" className="text-[10px] opacity-80">
          {open ? "▴" : "▾"}
        </span>
      </button>

      {open && (
        <div
          id={panelId}
          role="region"
          aria-label={`${location.code} ${location.name}`}
          className={`absolute left-0 top-full mt-2 z-30 w-68 max-w-[calc(100vw-2rem)] rounded-sm border-2 ${tone.badgeBorder} bg-midnight-navy/98 p-3 rpg-shadow-lg flex flex-col gap-2`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className={`font-label text-[11px] font-semibold ${tone.text}`}>
              {location.code} · {location.sectionLabel.toUpperCase()}
            </span>
            <div className="flex items-center gap-1">
              {isCurrent && (
                <span className="rounded-xs bg-pixel-yellow px-1.5 py-0.5 font-label text-[10px] font-bold text-midnight-navy">
                  {t.rpg.currentLocationBadge}
                </span>
              )}
              <span
                className={`rounded-xs px-1.5 py-0.5 font-label text-[10px] font-semibold ${
                  isDiscovered
                    ? "bg-meadow-green/20 text-meadow-green border border-meadow-green/50"
                    : "bg-deep-blue text-on-surface-variant border border-outline-variant"
                }`}
              >
                {isDiscovered ? t.rpg.discoveredStatus : t.rpg.lockedStatus}
              </span>
            </div>
          </div>

          <p className="font-body text-xs leading-relaxed text-on-surface-variant">
            {location.description}
          </p>

          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-outline-variant/60">
            <span className="font-label text-[10px] text-on-surface-variant truncate">
              {t.rpg.realmGuardiansLabel}: {location.guardians}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openWorldMap();
                }}
                className="inline-flex min-h-11 lg:min-h-8 items-center rounded-xs border border-pixel-yellow/80 bg-deep-blue px-2.5 py-1 font-label text-[10px] font-semibold text-pixel-yellow hover:bg-pixel-yellow hover:text-midnight-navy transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
              >
                {t.rpg.openWorldMapShort} →
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.rpg.closeLandmarkAria}
                className="inline-flex min-h-11 min-w-11 lg:min-h-8 lg:min-w-8 items-center justify-center rounded-xs text-on-surface-variant hover:bg-deep-blue hover:text-coral-red font-label text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
