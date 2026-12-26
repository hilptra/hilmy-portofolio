"use client";

import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import type { SectionId } from "@/data/navigation";
import {
  getHiddenCollectibles,
  getRpgQuests,
  getWorldLocations,
} from "@/data/i18n/content";
import {
  MAX_COLLECTIBLE_XP,
  MAX_TOTAL_XP,
} from "@/data/rpg-exploration";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";
import { useExplorationState } from "@/lib/rpg/exploration-store";
import { useRpgExploration } from "./rpg-exploration-provider";
import { CollectibleIcon } from "./collectible-icon";
import { WorldMapArchipelago } from "./world-map-archipelago";

interface WorldMapModalProps {
  open: boolean;
  onClose: () => void;
  onResetProgress: () => void;
}

const WorldMapContent = memo(function WorldMapContent({
  onClose,
  onResetProgress,
  onWarpToRealm,
  activeSection,
  animatePanel,
  reducedMotion,
}: {
  onClose: () => void;
  onResetProgress: () => void;
  onWarpToRealm: (sectionId: SectionId) => void;
  activeSection: SectionId;
  animatePanel: boolean;
  reducedMotion: boolean;
}) {
  const snapshot = useExplorationState();
  const { locale, t } = useTranslations();
  const [confirmReset, setConfirmReset] = useState(false);
  const worldLocations = useMemo(() => getWorldLocations(locale), [locale]);
  const rpgQuests = useMemo(() => getRpgQuests(locale), [locale]);
  const hiddenCollectibles = useMemo(
    () => getHiddenCollectibles(locale),
    [locale],
  );
  const [selectedId, setSelectedId] = useState<SectionId>(activeSection);
  const [osReducedMotion, setOsReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(MOTION_ALLOWED_QUERY);
    const sync = () => setOsReducedMotion(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const effectiveReducedMotion = reducedMotion || osReducedMotion;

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
    for (const item of hiddenCollectibles) {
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
  }, [snapshot, hiddenCollectibles]);

  const totalLocations = worldLocations.length;
  const selectedLocation =
    worldLocations.find((loc) => loc.id === selectedId) ?? worldLocations[0];
  const selectedIsDiscovered = selectedLocation
    ? visitedSet.has(selectedLocation.id)
    : false;
  const selectedIsCurrent = selectedLocation?.id === activeSection;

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
            {t.rpg.atlasLabel(discoveredCount, totalLocations)}
          </span>
          <h2
            id="world-map-title"
            className="font-display text-display-md text-warm-cream"
          >
            {t.rpg.worldMapTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t.rpg.closeWorldMapAria}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border-2 border-coral-red bg-deep-blue px-3 font-label text-label-sm text-warm-cream hover:bg-coral-red hover:text-midnight-navy transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
        >
          {t.rpg.closeWorldMap}
        </button>
      </header>

      {/* XP & Realm Explorer Summary Bar */}
      <div className="rounded-sm bg-deep-blue border border-outline-variant p-3 sm:p-gutter-md flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-label text-label-sm text-turquoise">
              {t.rpg.experienceLabel}
            </span>
            <span className="px-2 py-0.5 rounded-xs bg-midnight-navy border border-pixel-yellow font-label text-label-sm text-pixel-yellow">
              {snapshot.xp} / {MAX_TOTAL_XP} XP
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {achievementSet.has("realm-explorer") ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xs bg-meadow-green text-midnight-navy font-label text-label-sm font-semibold">
                {t.rpg.realmExplorerUnlocked}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xs bg-midnight-navy border border-outline-variant font-label text-label-sm text-on-surface-variant">
                {t.rpg.realmExplorerLocked}
              </span>
            )}
          </div>
        </div>

        <div
          className="quest-progress-track h-2.5 w-full overflow-hidden rounded-xs border"
          role="progressbar"
          aria-label={t.rpg.xpProgressAria}
          aria-valuenow={snapshot.xp}
          aria-valuemin={0}
          aria-valuemax={MAX_TOTAL_XP}
        >
          <div
            style={{ width: `${xpPercent}%` }}
            className={`quest-progress-fill h-full ${
              animatePanel ? "transition-[width] duration-300" : "transition-none"
            }`}
          />
        </div>
      </div>

      {/* Interactive Voxel Archipelago World */}
      <section aria-labelledby="world-map-nodes-heading" className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3
            id="world-map-nodes-heading"
            className="font-label text-label-sm text-sky-blue uppercase"
          >
            {t.rpg.voxelArchipelagoHeading}
          </h3>
          <span className="font-label text-[11px] text-on-surface-variant">
            {t.rpg.selectIslandPrompt(totalLocations)}
          </span>
        </div>

        <div className="mx-auto w-full max-w-3xl flex flex-col gap-3">
          <WorldMapArchipelago
            selectedId={selectedId}
            currentRealmId={activeSection}
            visitedSet={visitedSet}
            reducedMotion={effectiveReducedMotion}
            onSelect={setSelectedId}
          />

          {selectedLocation && (
            <div className="rounded-sm border border-turquoise/60 bg-deep-blue/90 p-3 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-label text-[11px] font-semibold uppercase text-pixel-yellow">
                    {t.rpg.selectedRealmHeading} · {selectedLocation.code}
                  </span>
                  <span className="font-headline text-body-md font-bold text-warm-cream">
                    {selectedLocation.name}
                  </span>
                  <span className="rounded-xs border border-outline-variant bg-midnight-navy px-1.5 py-0.5 font-label text-[10px] text-sky-blue">
                    {selectedLocation.sectionLabel}
                  </span>
                  {selectedIsCurrent && (
                    <span className="rounded-xs bg-pixel-yellow px-1.5 py-0.5 font-label text-[10px] font-bold text-midnight-navy">
                      {t.rpg.currentLocationBadge}
                    </span>
                  )}
                  <span
                    className={`rounded-xs px-1.5 py-0.5 font-label text-[10px] font-semibold ${
                      selectedIsDiscovered
                        ? "bg-meadow-green/20 text-meadow-green border border-meadow-green/50"
                        : "bg-midnight-navy text-on-surface-variant border border-outline-variant"
                    }`}
                  >
                    {selectedIsDiscovered
                      ? t.rpg.discoveredStatus
                      : t.rpg.lockedStatus}
                  </span>
                </div>

                <p className="font-body text-body-sm text-on-surface-variant">
                  {selectedLocation.description}
                </p>

                <span className="font-label text-[11px] text-turquoise">
                  {t.rpg.realmGuardiansLabel}: {selectedLocation.guardians}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onWarpToRealm(selectedLocation.id)}
                className={`inline-flex min-h-11 shrink-0 items-center justify-center rounded-sm border-2 border-warm-cream bg-pixel-yellow px-3.5 py-2 font-label text-label-sm font-semibold text-midnight-navy rpg-shadow rpg-btn-press hover:bg-sunset-orange cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise ${
                  animatePanel ? "transition-colors duration-120" : "transition-none"
                }`}
              >
                {t.rpg.warpToRealm}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Quest Progress List */}
      <section aria-labelledby="world-map-quests-heading" className="flex flex-col gap-2">
        <h3
          id="world-map-quests-heading"
          className="font-label text-label-sm text-sunset-orange uppercase"
        >
          {t.rpg.activeQuestsHeading(
            snapshot.completedQuestIds.length,
            rpgQuests.length,
          )}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {rpgQuests.map((quest) => {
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
                    <span className="font-label text-[11px] text-lavender">
                      {t.rpg.rewardBadgePrefix} {quest.achievementLabel}
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-end shrink-0 gap-1">
                  <span
                    className={`px-1.5 py-0.5 rounded-xs font-label text-[11px] font-semibold ${
                      isDone
                        ? "bg-meadow-green text-midnight-navy"
                        : "bg-midnight-navy text-pixel-yellow border border-pixel-yellow/50"
                    }`}
                  >
                    {isDone
                      ? `${t.rpg.donePrefix} +${quest.xpReward} XP`
                      : `+${quest.xpReward} XP`}
                  </span>
                  <span className="font-label text-[11px] text-on-surface-variant">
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
            {t.rpg.artifactCollectionHeading}
          </h3>
          <div className="flex flex-wrap items-center gap-2 font-label text-[11px]">
            <span className="px-2 py-0.5 rounded-xs bg-deep-blue border border-turquoise/50 text-warm-cream">
              {t.rpg.collectedCount(collectedCount, hiddenCollectibles.length)}
            </span>
            <span className="px-2 py-0.5 rounded-xs bg-deep-blue border border-pixel-yellow/50 text-pixel-yellow">
              {t.rpg.collectibleXp(collectibleXp, MAX_COLLECTIBLE_XP)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {hiddenCollectibles.map((item) => {
            const isCollected = collectedSet.has(item.id);
            const locationLabel =
              worldLocations.find((loc) => loc.id === item.sectionId)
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
                        isCollected ? "" : "opacity-50 grayscale-40"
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
                    <span className="font-label text-[11px] text-on-surface-variant">
                      {locationLabel} · +{item.xpReward} XP
                    </span>
                  </div>
                </div>

                <span
                  className={`shrink-0 px-1.5 py-0.5 rounded-xs font-label text-[11px] font-semibold ${
                    isCollected
                      ? "bg-meadow-green text-midnight-navy"
                      : "bg-deep-blue text-warm-cream/90 border border-outline"
                  }`}
                >
                  {isCollected ? t.rpg.discoveredStatus : t.rpg.lockedStatus}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modal Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-2 pt-gutter-sm border-t border-outline-variant">
        <span className="font-label text-label-sm text-on-surface-variant">
          {t.rpg.savedLocally}
        </span>
        {confirmReset ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-label text-label-sm text-coral-red">
              {t.rpg.resetConfirmPrompt}
            </span>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onResetProgress();
              }}
              className="inline-flex min-h-11 items-center px-3 py-1.5 rounded-sm border border-coral-red bg-coral-red text-midnight-navy font-label text-label-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
            >
              {t.rpg.resetConfirmYes}
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="inline-flex min-h-11 items-center px-3 py-1.5 rounded-sm border border-outline-variant bg-deep-blue text-warm-cream font-label text-label-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
            >
              {t.rpg.resetConfirmCancel}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex min-h-11 items-center px-3 py-1.5 rounded-sm border border-outline-variant bg-deep-blue hover:border-coral-red hover:text-coral-red font-label text-label-sm text-on-surface-variant transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
          >
            {t.rpg.resetProgress}
          </button>
        )}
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
  const { activeSection, lockRealm } = useRpgExploration();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const pendingScrollTargetRef = useRef<SectionId | null>(null);

  function handleWarpToRealm(sectionId: SectionId) {
    pendingScrollTargetRef.current = sectionId;
    onClose();
  }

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
        lockRealm(targetId);
        const motionAllowed =
          !globalMotionPaused &&
          window.matchMedia(MOTION_ALLOWED_QUERY).matches;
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

  return (
    <dialog
      ref={dialogRef}
      onClose={handleDialogClose}
      onClick={handleBackdropClick}
      aria-labelledby="world-map-title"
      className="m-auto w-[calc(100%-1rem)] sm:w-[calc(100%-1.5rem)] max-w-6xl rounded bg-midnight-navy text-warm-cream border-2 border-turquoise rpg-shadow-lg p-0 backdrop:bg-midnight-navy/85"
    >
      {/* Mount modal body only while open so background scroll never re-renders modal DOM */}
      {open && (
        <WorldMapContent
          onClose={onClose}
          onResetProgress={onResetProgress}
          onWarpToRealm={handleWarpToRealm}
          activeSection={activeSection}
          animatePanel={!globalMotionPaused}
          reducedMotion={globalMotionPaused}
        />
      )}
    </dialog>
  );
});
