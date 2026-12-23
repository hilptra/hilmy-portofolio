"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SpriteSheetModal } from "@/components/pixel-sprites/sprite-sheet-modal";
import { WorldMapArchipelago } from "@/components/rpg/world-map-archipelago";
import type { SectionId } from "@/data/navigation";
import { useTranslations } from "@/lib/i18n/use-translations";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";
import { useExplorationState } from "@/lib/rpg/exploration-store";
import { useHeroMotion } from "./hero-npcs";

/**
 * Relocated Hero controls bar (Hero Sprites modal trigger, Motion On/Off toggle,
 * and R3F READY status badge) rendered above the main Hero heading.
 */
export function HeroControls() {
  const { motionPaused, toggleMotion } = useHeroMotion();
  const { t } = useTranslations();
  const [spritesOpen, setSpritesOpen] = useState(false);
  const handleCloseSprites = useCallback(() => setSpritesOpen(false), []);

  return (
    <>
      <button
        type="button"
        id="open-sprites-btn"
        onClick={() => setSpritesOpen(true)}
        className="inline-flex min-h-10 items-center gap-1.5 px-2.5 py-1 rounded-xs bg-deep-blue/85 border border-pixel-yellow/80 hover:bg-pixel-yellow hover:text-midnight-navy font-label text-label-sm text-pixel-yellow transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="3"
            y="4"
            width="10"
            height="8"
            rx="1"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect x="5.5" y="6.5" width="1.5" height="1.5" fill="currentColor" />
          <rect x="9" y="6.5" width="1.5" height="1.5" fill="currentColor" />
          <path d="M8 2V4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span>{t.hero.heroSpritesBtn}</span>
      </button>

      <button
        type="button"
        aria-pressed={motionPaused}
        onClick={toggleMotion}
        className="inline-flex min-h-10 items-center gap-1.5 px-2.5 py-1 rounded-xs bg-deep-blue/85 border border-turquoise/80 hover:border-pixel-yellow font-label text-label-sm text-turquoise transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          {motionPaused ? (
            <path d="M5 3.5L12.5 8L5 12.5V3.5Z" fill="currentColor" />
          ) : (
            <path
              d="M4.5 3.5H7V12.5H4.5V3.5ZM9 3.5H11.5V12.5H9V3.5Z"
              fill="currentColor"
            />
          )}
        </svg>
        <span>{motionPaused ? t.hero.motionOff : t.hero.motionOn}</span>
      </button>

      <SpriteSheetModal
        open={spritesOpen}
        onClose={handleCloseSprites}
      />
    </>
  );
}

/**
 * Interactive Hero Voxel Archipelago stage:
 * renders the enlarged 6-realm floating island world directly in the right Hero
 * column with multi-layer parallax, 3D hover tilt, and section warp navigation.
 */
export function HeroIslandStage() {
  const { motionPaused } = useHeroMotion();
  const snapshot = useExplorationState();

  const [selectedId, setSelectedId] = useState<SectionId | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const motionDisabled = motionPaused || reducedMotion;

  useEffect(() => {
    const mq = window.matchMedia(MOTION_ALLOWED_QUERY);
    const sync = () => setReducedMotion(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const visitedSet = useMemo(
    () => new Set(snapshot.visitedSections),
    [snapshot.visitedSections],
  );

  function handleSelectRealm(sectionId: SectionId) {
    setSelectedId(sectionId);
    handleEnterRealm(sectionId);
  }

  function handleEnterRealm(sectionId: SectionId) {
    const targetEl = document.getElementById(sectionId);
    if (!targetEl) return;

    targetEl.scrollIntoView({
      behavior: motionDisabled ? "auto" : "smooth",
      block: "start",
    });
    window.history.replaceState(null, "", `#${sectionId}`);

    const hadTabIndex = targetEl.hasAttribute("tabindex");
    if (!hadTabIndex) {
      targetEl.setAttribute("tabindex", "-1");
      targetEl.addEventListener(
        "blur",
        () => {
          targetEl.removeAttribute("tabindex");
        },
        { once: true },
      );
    }
    targetEl.focus({ preventScroll: true });
  }

  return (
    <div
      className={`col-span-12 lg:col-span-6 flex flex-col items-center lg:items-stretch ${
        motionDisabled ? "is-paused" : ""
      }`}
    >
      <div data-reveal="scale" className="w-full">
        <WorldMapArchipelago
          variant="hero"
          selectedId={selectedId}
          visitedSet={visitedSet}
          reducedMotion={motionDisabled}
          onSelect={handleSelectRealm}
        />
      </div>
    </div>
  );
}
