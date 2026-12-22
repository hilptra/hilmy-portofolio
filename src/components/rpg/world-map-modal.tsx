"use client";

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type MouseEvent,
} from "react";
import type { SectionId } from "@/data/navigation";
import {
  HIDDEN_COLLECTIBLES,
  MAX_COLLECTIBLE_XP,
  MAX_TOTAL_XP,
  RPG_QUESTS,
  WORLD_LOCATIONS,
  type WorldLocationIcon,
} from "@/data/rpg-exploration";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";
import { useExplorationState } from "@/lib/rpg/exploration-store";
import { CollectibleIcon } from "./collectible-icon";

interface WorldMapModalProps {
  open: boolean;
  onClose: () => void;
  onResetProgress: () => void;
}

const LocationPixelIcon = memo(function LocationPixelIcon({
  icon,
}: {
  icon: WorldLocationIcon;
}) {
  switch (icon) {
    case "sky":
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="size-5" aria-hidden="true">
          <rect x="4" y="4" width="8" height="3" fill="#74C0FC" />
          <rect x="2" y="7" width="12" height="3" fill="#FFF4DC" />
          <rect x="5" y="10" width="6" height="2" fill="#8CE99A" />
          <rect x="6" y="12" width="4" height="2" fill="#263C48" />
        </svg>
      );
    case "village":
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="size-5" aria-hidden="true">
          <rect x="3" y="5" width="10" height="3" fill="#FF6B6B" />
          <rect x="5" y="3" width="6" height="2" fill="#FF6B6B" />
          <rect x="4" y="8" width="8" height="6" fill="#FFF4DC" />
          <rect x="7" y="10" width="2" height="4" fill="#FFB84D" />
        </svg>
      );
    case "workshop":
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="size-5" aria-hidden="true">
          <rect x="3" y="4" width="10" height="2" fill="#FFE66D" />
          <rect x="5" y="6" width="6" height="3" fill="#38D9C5" />
          <rect x="4" y="9" width="8" height="4" fill="#68749E" />
          <rect x="2" y="13" width="12" height="2" fill="#171B35" />
        </svg>
      );
    case "archipelago":
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="size-5" aria-hidden="true">
          <rect x="2" y="7" width="5" height="3" fill="#8CE99A" />
          <rect x="9" y="5" width="5" height="4" fill="#FFE66D" />
          <rect x="1" y="11" width="14" height="3" fill="#38D9C5" />
        </svg>
      );
    case "trail":
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="size-5" aria-hidden="true">
          <rect x="7" y="2" width="2" height="6" fill="#8CE99A" />
          <rect x="5" y="4" width="6" height="4" fill="#8CE99A" />
          <rect x="3" y="10" width="10" height="3" fill="#FFB84D" />
          <rect x="7" y="8" width="2" height="2" fill="#68749E" />
        </svg>
      );
    case "portal":
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="size-5" aria-hidden="true">
          <rect x="4" y="2" width="8" height="2" fill="#38D9C5" />
          <rect x="3" y="4" width="2" height="8" fill="#38D9C5" />
          <rect x="11" y="4" width="2" height="8" fill="#38D9C5" />
          <rect x="4" y="12" width="8" height="2" fill="#38D9C5" />
          <rect x="6" y="5" width="4" height="6" fill="#F783AC" />
          <rect x="7" y="7" width="2" height="2" fill="#FFE66D" />
        </svg>
      );
  }
});

const WorldMapContent = memo(function WorldMapContent({
  onClose,
  onNavigate,
  onResetProgress,
  animatePanel,
}: {
  onClose: () => void;
  onNavigate: (sectionId: SectionId) => void;
  onResetProgress: () => void;
  animatePanel: boolean;
}) {
  const snapshot = useExplorationState();

  const {
    visitedSet,
    completedSet,
    achievementSet,
    collectedSet,
    discoveredCount,
    collectedCount,
    collectibleXp,
    xpPercent,
  } = useMemo(() => {
    const visited = new Set(snapshot.visitedSections);
    const completed = new Set(snapshot.completedQuestIds);
    const achievements = new Set(snapshot.unlockedAchievements);
    const collected = new Set(snapshot.collectedIds);
    const count = snapshot.visitedSections.length;
    const cCount = collected.size;
    let cXp = 0;
    for (const item of HIDDEN_COLLECTIBLES) {
      if (collected.has(item.id)) {
        cXp += item.xpReward;
      }
    }
    const pct =
      MAX_TOTAL_XP > 0
        ? Math.min(100, Math.round((snapshot.xp / MAX_TOTAL_XP) * 100))
        : 0;
    return {
      visitedSet: visited,
      completedSet: completed,
      achievementSet: achievements,
      collectedSet: collected,
      discoveredCount: count,
      collectedCount: cCount,
      collectibleXp: cXp,
      xpPercent: pct,
    };
  }, [snapshot]);

  const totalLocations = WORLD_LOCATIONS.length;

  return (
    <div
      className={`flex max-h-[88dvh] flex-col gap-gutter-md overflow-y-auto p-4 sm:p-gutter-lg ${
        animatePanel ? "animate-modal-in" : ""
      }`}
    >
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-pixel-yellow">
            EXPLORATION ATLAS // {discoveredCount}/{totalLocations} REALMS
          </span>
          <h2
            id="world-map-title"
            className="font-display text-display-md text-warm-cream"
          >
            World Map &amp; Quest Log
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close World Map modal"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border-2 border-coral-red bg-deep-blue px-3 font-label text-label-sm text-warm-cream hover:bg-coral-red hover:text-midnight-navy transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
        >
          CLOSE ×
        </button>
      </header>

      {/* XP & Realm Explorer Summary Bar */}
      <div className="rounded-sm bg-deep-blue border border-outline-variant p-3 sm:p-gutter-md flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-label text-label-sm text-turquoise">
              EXPERIENCE
            </span>
            <span className="px-2 py-0.5 rounded-xs bg-midnight-navy border border-pixel-yellow font-label text-label-sm text-pixel-yellow">
              {snapshot.xp} / {MAX_TOTAL_XP} XP
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {achievementSet.has("realm-explorer") ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xs bg-meadow-green text-midnight-navy font-label text-label-sm font-semibold">
                ★ REALM EXPLORER UNLOCKED
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xs bg-midnight-navy border border-outline-variant font-label text-label-sm text-on-surface-variant">
                BADGE: REALM EXPLORER (LOCKED)
              </span>
            )}
          </div>
        </div>

        <div
          className="h-2.5 w-full overflow-hidden rounded-xs bg-midnight-navy border border-outline-variant"
          role="progressbar"
          aria-label="Exploration XP progress"
          aria-valuenow={snapshot.xp}
          aria-valuemin={0}
          aria-valuemax={MAX_TOTAL_XP}
        >
          <div
            style={{ width: `${xpPercent}%` }}
            className="h-full bg-pixel-yellow transition-[width] duration-300"
          />
        </div>
      </div>

      {/* Interactive 6-Location World Map Grid with Route Connectors */}
      <section aria-labelledby="world-map-nodes-heading" className="flex flex-col gap-2">
        <h3
          id="world-map-nodes-heading"
          className="font-label text-label-sm text-sky-blue uppercase"
        >
          Select a Realm to Travel
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {WORLD_LOCATIONS.map((location, index) => {
            const isDiscovered = visitedSet.has(location.id);
            const hasNext = index < WORLD_LOCATIONS.length - 1;

            return (
              <div key={location.id} className="relative flex flex-col">
                <button
                  type="button"
                  onClick={() => onNavigate(location.id)}
                  aria-label={`Travel to ${location.name} (${location.sectionLabel}) — ${
                    isDiscovered ? "Discovered" : "Undiscovered"
                  }`}
                  className={`group relative flex h-full flex-col justify-between gap-2.5 rounded-sm border-2 p-3 text-left transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
                    isDiscovered
                      ? "bg-deep-blue border-turquoise hover:border-pixel-yellow"
                      : "bg-midnight-navy/90 border-outline-variant hover:border-sky-blue"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex size-9 shrink-0 items-center justify-center rounded-xs border ${
                          isDiscovered
                            ? "bg-dark-teal border-turquoise"
                            : "bg-deep-blue border-outline-variant opacity-80"
                        }`}
                      >
                        <LocationPixelIcon icon={location.icon} />
                      </span>
                      <div className="flex flex-col">
                        <span className="font-label text-[10px] text-on-surface-variant">
                          ZONE {location.code} · {location.sectionLabel.toUpperCase()}
                        </span>
                        <span className="font-headline text-body-md font-bold text-warm-cream group-hover:text-pixel-yellow transition-colors duration-120">
                          {location.name}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 px-1.5 py-0.5 rounded-xs font-label text-[10px] font-semibold ${
                        isDiscovered
                          ? "bg-meadow-green text-midnight-navy"
                          : "bg-deep-blue text-on-surface-variant border border-outline-variant"
                      }`}
                    >
                      {isDiscovered ? "DISCOVERED" : "UNDISCOVERED"}
                    </span>
                  </div>

                  <p className="font-body text-body-sm text-on-surface-variant">
                    {location.description}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant/60">
                    <span className="font-label text-[10px] text-sunset-orange">
                      NPC: {location.guardians}
                    </span>
                    <span className="font-label text-[10px] text-pixel-yellow group-hover:translate-x-0.5 transition-transform duration-120">
                      WARP →
                    </span>
                  </div>
                </button>

                {hasNext && (
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 w-3 h-0.5 bg-turquoise/50 pointer-events-none"
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Quest Progress List */}
      <section aria-labelledby="world-map-quests-heading" className="flex flex-col gap-2">
        <h3
          id="world-map-quests-heading"
          className="font-label text-label-sm text-sunset-orange uppercase"
        >
          Active Quests ({snapshot.completedQuestIds.length}/{RPG_QUESTS.length})
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {RPG_QUESTS.map((quest) => {
            const isDone = completedSet.has(quest.id);
            const visitedReqCount = quest.requiredSections.filter((id) =>
              visitedSet.has(id),
            ).length;

            return (
              <div
                key={quest.id}
                className={`rounded-sm border p-3 flex items-start justify-between gap-2 ${
                  isDone
                    ? "bg-dark-teal/70 border-meadow-green"
                    : "bg-deep-blue/80 border-outline-variant"
                }`}
              >
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`inline-block size-2 ${
                        isDone ? "bg-meadow-green" : "bg-pixel-yellow"
                      }`}
                    />
                    <span className="font-headline text-body-sm font-semibold text-warm-cream">
                      {quest.title}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {quest.description}
                  </p>
                  {quest.achievementLabel && (
                    <span className="font-label text-[10px] text-lavender">
                      Reward Badge: {quest.achievementLabel}
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-end shrink-0 gap-1">
                  <span
                    className={`px-1.5 py-0.5 rounded-xs font-label text-[10px] font-semibold ${
                      isDone
                        ? "bg-meadow-green text-midnight-navy"
                        : "bg-midnight-navy text-pixel-yellow border border-pixel-yellow/50"
                    }`}
                  >
                    {isDone
                      ? `DONE +${quest.xpReward} XP`
                      : `+${quest.xpReward} XP`}
                  </span>
                  <span className="font-label text-[10px] text-on-surface-variant">
                    {visitedReqCount}/{quest.requiredSections.length}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Artifact Collection Inventory */}
      <section
        aria-labelledby="world-map-artifacts-heading"
        className="flex flex-col gap-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3
            id="world-map-artifacts-heading"
            className="font-label text-label-sm text-turquoise uppercase"
          >
            ARTIFACT COLLECTION
          </h3>
          <div className="flex flex-wrap items-center gap-2 font-label text-[10px]">
            <span className="px-2 py-0.5 rounded-xs bg-deep-blue border border-turquoise/50 text-warm-cream">
              COLLECTED: {collectedCount} / {HIDDEN_COLLECTIBLES.length}
            </span>
            <span className="px-2 py-0.5 rounded-xs bg-deep-blue border border-pixel-yellow/50 text-pixel-yellow">
              COLLECTIBLE XP: {collectibleXp} / {MAX_COLLECTIBLE_XP}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {HIDDEN_COLLECTIBLES.map((item) => {
            const isCollected = collectedSet.has(item.id);
            const locationLabel =
              WORLD_LOCATIONS.find((loc) => loc.id === item.sectionId)
                ?.sectionLabel ?? item.sectionId;

            return (
              <div
                key={item.id}
                className={`rounded-sm border p-3 flex items-center justify-between gap-2.5 ${
                  isCollected
                    ? "bg-dark-teal/70 border-turquoise"
                    : "bg-midnight-navy/75 border-outline-variant"
                }`}
              >
                <div className="min-w-0 flex items-center gap-2.5">
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xs border ${
                      isCollected
                        ? "bg-deep-blue border-turquoise"
                        : "bg-deep-blue/60 border-outline-variant"
                    }`}
                  >
                    <CollectibleIcon
                      id={item.id}
                      className={`size-6 ${
                        isCollected ? "" : "opacity-35 grayscale"
                      }`}
                    />
                  </span>
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span
                      className={`font-headline text-body-sm font-semibold truncate ${
                        isCollected ? "text-warm-cream" : "text-on-surface-variant"
                      }`}
                    >
                      {item.name}
                    </span>
                    <span className="font-label text-[10px] text-on-surface-variant">
                      {locationLabel} · +{item.xpReward} XP
                    </span>
                  </div>
                </div>

                <span
                  className={`shrink-0 px-1.5 py-0.5 rounded-xs font-label text-[10px] font-semibold ${
                    isCollected
                      ? "bg-meadow-green text-midnight-navy"
                      : "bg-deep-blue text-on-surface-variant border border-outline-variant"
                  }`}
                >
                  {isCollected ? "DISCOVERED" : "LOCKED"}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modal Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-2 pt-gutter-sm border-t border-outline-variant">
        <span className="font-label text-label-sm text-on-surface-variant">
          Progress saved locally in browser
        </span>
        <button
          type="button"
          onClick={onResetProgress}
          className="inline-flex min-h-10 items-center px-3 py-1.5 rounded-sm border border-outline-variant bg-deep-blue hover:border-coral-red hover:text-coral-red font-label text-label-sm text-on-surface-variant transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
        >
          Reset Progress
        </button>
      </footer>
    </div>
  );
});

export const WorldMapModal = memo(function WorldMapModal({
  open,
  onClose,
  onResetProgress,
}: WorldMapModalProps) {
  const globalMotionPaused = useGlobalMotionPaused();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const pendingScrollTargetRef = useRef<SectionId | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!open) {
      if (dialog.open) {
        dialog.close();
      }
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    // Compensate scrollbar width to avoid full-page reflow & horizontal shift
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
  }, [open]);

  function handleDialogClose() {
    onClose();
    const targetId = pendingScrollTargetRef.current;
    pendingScrollTargetRef.current = null;

    if (targetId) {
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        const motionAllowed = window.matchMedia(MOTION_ALLOWED_QUERY).matches;
        targetEl.scrollIntoView({
          behavior: motionAllowed ? "smooth" : "auto",
          block: "start",
        });
        window.history.replaceState(null, "", `#${targetId}`);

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
      return;
    }

    previousFocusRef.current?.focus();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      onClose();
    }
  }

  const handleNavigate = useCallback(
    (sectionId: SectionId) => {
      pendingScrollTargetRef.current = sectionId;
      onClose();
    },
    [onClose],
  );

  return (
    <dialog
      ref={dialogRef}
      onClose={handleDialogClose}
      onClick={handleBackdropClick}
      aria-labelledby="world-map-title"
      className="m-auto w-[calc(100%-1.5rem)] max-w-4xl rounded bg-midnight-navy text-warm-cream border-2 border-turquoise rpg-shadow-lg p-0 backdrop:bg-midnight-navy/85"
    >
      {/* Mount modal body only while open so background scroll never re-renders modal DOM */}
      {open && (
        <WorldMapContent
          onClose={onClose}
          onNavigate={handleNavigate}
          onResetProgress={onResetProgress}
          animatePanel={!globalMotionPaused}
        />
      )}
    </dialog>
  );
});
