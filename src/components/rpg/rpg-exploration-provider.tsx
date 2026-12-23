"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { getHiddenCollectibles, getRpgQuests } from "@/data/i18n/content";
import { navItems, type SectionId } from "@/data/navigation";
import type { HiddenCollectible, RpgQuest } from "@/data/rpg-exploration";
import { hydrateLocaleStore } from "@/lib/i18n/locale-store";
import { hydrateThemeStore } from "@/lib/theme/theme-store";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";
import {
  discoverSection,
  hydrateExplorationStore,
  resetExplorationProgress,
  subscribeArtifactCollects,
  subscribeQuestUnlocks,
  useExplorationState,
  type ExplorationState,
} from "@/lib/rpg/exploration-store";
import { CollectibleIcon } from "./collectible-icon";

const WorldMapModal = dynamic(
  () => import("./world-map-modal").then((mod) => mod.WorldMapModal),
  { ssr: false },
);

interface RpgExplorationContextValue {
  snapshot: ExplorationState;
  mapOpen: boolean;
  openWorldMap: () => void;
  closeWorldMap: () => void;
  resetProgress: () => void;
}

type ToastInput =
  | {
      kind: "quest";
      quest: RpgQuest;
    }
  | {
      kind: "artifact";
      artifact: HiddenCollectible;
    };

type ExplorationToastItem = ToastInput & {
  key: number;
  exiting: boolean;
};

const MAX_VISIBLE_TOASTS = 2;
const TOAST_STAY_MS = 3100;
const TOAST_EXIT_MS = 180;

const RpgExplorationContext = createContext<RpgExplorationContextValue | null>(
  null,
);

export function useRpgExploration(): RpgExplorationContextValue {
  const ctx = useContext(RpgExplorationContext);
  if (!ctx) {
    throw new Error(
      "useRpgExploration must be used inside RpgExplorationProvider",
    );
  }
  return ctx;
}

const VALID_SECTION_SET = new Set<string>(navItems.map((item) => item.id));

export function RpgExplorationProvider({ children }: { children: ReactNode }) {
  const snapshot = useExplorationState();
  const globalMotionPaused = useGlobalMotionPaused();
  const { locale, t } = useTranslations();

  const [mapOpen, setMapOpen] = useState(false);
  const [hasOpenedMap, setHasOpenedMap] = useState(false);
  const [toasts, setToasts] = useState<ExplorationToastItem[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const motionReducedRef = useRef(false);
  const nextKeyRef = useRef(1);
  const timersMapRef = useRef<
    Map<number, { stay?: number; exit?: number }>
  >(new Map());

  const motionReduced = globalMotionPaused || reducedMotion;

  useEffect(() => {
    motionReducedRef.current = motionReduced;
  }, [motionReduced]);

  useEffect(() => {
    const mq = window.matchMedia(MOTION_ALLOWED_QUERY);
    const sync = () => setReducedMotion(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const clearToastTimers = useCallback((key: number) => {
    const timers = timersMapRef.current.get(key);
    if (!timers) return;
    if (timers.stay !== undefined) window.clearTimeout(timers.stay);
    if (timers.exit !== undefined) window.clearTimeout(timers.exit);
    timersMapRef.current.delete(key);
  }, []);

  const startToastExit = useCallback((key: number) => {
    if (motionReducedRef.current) {
      setToasts((prev) => prev.filter((item) => item.key !== key));
      return;
    }

    setToasts((prev) =>
      prev.map((item) => (item.key === key ? { ...item, exiting: true } : item)),
    );
  }, []);

  const enqueueToasts = useCallback((items: readonly ToastInput[]) => {
    if (items.length === 0) return;

    const addedItems: ExplorationToastItem[] = items.map((entry) => ({
      ...entry,
      key: nextKeyRef.current++,
      exiting: false,
    }));

    setToasts((prev) => {
      const combined = [...prev, ...addedItems];
      const activeItems = combined.filter((item) => !item.exiting);
      if (activeItems.length <= MAX_VISIBLE_TOASTS) {
        return combined;
      }

      const overflowCount = activeItems.length - MAX_VISIBLE_TOASTS;
      const exitSet = new Set(
        activeItems.slice(0, overflowCount).map((item) => item.key),
      );

      if (motionReducedRef.current) {
        return combined.filter((item) => !exitSet.has(item.key));
      }

      return combined.map((item) =>
        exitSet.has(item.key) ? { ...item, exiting: true } : item,
      );
    });
  }, []);

  // Synchronize stay & exit timers declaratively outside React state updaters (Strict Mode safe)
  useEffect(() => {
    const currentKeys = new Set(toasts.map((item) => item.key));
    for (const existingKey of Array.from(timersMapRef.current.keys())) {
      if (!currentKeys.has(existingKey)) {
        clearToastTimers(existingKey);
      }
    }

    for (const item of toasts) {
      const existing = timersMapRef.current.get(item.key);
      if (!item.exiting) {
        if (!existing?.stay) {
          const stayTimer = window.setTimeout(() => {
            startToastExit(item.key);
          }, TOAST_STAY_MS);
          timersMapRef.current.set(item.key, {
            ...existing,
            stay: stayTimer,
          });
        }
        continue;
      }

      if (existing?.stay !== undefined) {
        window.clearTimeout(existing.stay);
        existing.stay = undefined;
      }

      if (motionReduced) {
        clearToastTimers(item.key);
        continue;
      }

      if (existing?.exit === undefined) {
        const exitTimer = window.setTimeout(() => {
          clearToastTimers(item.key);
          setToasts((curr) => curr.filter((t) => t.key !== item.key));
        }, TOAST_EXIT_MS);
        timersMapRef.current.set(item.key, { exit: exitTimer });
      }
    }
  }, [toasts, motionReduced, clearToastTimers, startToastExit]);

  // Hydrate stores, subscribe to newly unlocked quests & artifacts, and observe all 8 sections
  useEffect(() => {
    const cleanupLocale = hydrateLocaleStore();
    const cleanupTheme = hydrateThemeStore();
    const cleanupStorage = hydrateExplorationStore();
    const unsubscribeQuests = subscribeQuestUnlocks((newlyCompleted) => {
      enqueueToasts(
        newlyCompleted.map((quest) => ({ kind: "quest" as const, quest })),
      );
    });
    const unsubscribeArtifacts = subscribeArtifactCollects((artifact) => {
      enqueueToasts([{ kind: "artifact" as const, artifact }]);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          if (VALID_SECTION_SET.has(id)) {
            discoverSection(id as SectionId);
          }
        }
      },
      { threshold: 0, rootMargin: "-45% 0px -45% 0px" },
    );

    for (const item of navItems) {
      const sectionEl = document.getElementById(item.id);
      if (sectionEl) {
        observer.observe(sectionEl);
      }
    }

    const checkNearBottom = () => {
      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 24
      ) {
        discoverSection("contact");
      }
    };

    checkNearBottom();
    window.addEventListener("scroll", checkNearBottom, { passive: true });

    const timersMap = timersMapRef.current;
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", checkNearBottom);
      unsubscribeQuests();
      unsubscribeArtifacts();
      cleanupStorage();
      cleanupTheme();
      cleanupLocale();
      timersMap.forEach((entry) => {
        if (entry.stay !== undefined) window.clearTimeout(entry.stay);
        if (entry.exit !== undefined) window.clearTimeout(entry.exit);
      });
      timersMap.clear();
    };
  }, [enqueueToasts]);

  const openWorldMap = useCallback(() => {
    setHasOpenedMap(true);
    setMapOpen(true);
  }, []);
  const closeWorldMap = useCallback(() => setMapOpen(false), []);

  const handleResetProgress = useCallback(() => {
    timersMapRef.current.forEach((entry) => {
      if (entry.stay !== undefined) window.clearTimeout(entry.stay);
      if (entry.exit !== undefined) window.clearTimeout(entry.exit);
    });
    timersMapRef.current.clear();
    setToasts([]);
    resetExplorationProgress();
  }, []);

  const contextValue = useMemo(
    () => ({
      snapshot,
      mapOpen,
      openWorldMap,
      closeWorldMap,
      resetProgress: handleResetProgress,
    }),
    [snapshot, mapOpen, openWorldMap, closeWorldMap, handleResetProgress],
  );

  const localizedQuests = useMemo(() => getRpgQuests(locale), [locale]);
  const localizedCollectibles = useMemo(
    () => getHiddenCollectibles(locale),
    [locale],
  );

  // Render viewport-fixed compact toast stack via Portal so section scroll never affects position
  const visibleToasts = toasts.slice(-MAX_VISIBLE_TOASTS);

  return (
    <RpgExplorationContext.Provider value={contextValue}>
      {children}

      {/* Compact Quest & Artifact Toast Stack (max 2 visible, lower-left) */}
      {isClient &&
        visibleToasts.length > 0 &&
        createPortal(
          <div
            aria-live="polite"
            className="pointer-events-none fixed left-3 bottom-3 sm:left-5 sm:bottom-5 z-40 flex w-56 sm:w-64 max-w-[calc(100vw-6.5rem)] flex-col gap-1.5"
          >
            {visibleToasts.map((item) => {
              const localizedQuest =
                item.kind === "quest"
                  ? (localizedQuests.find((q) => q.id === item.quest.id) ??
                    item.quest)
                  : null;
              const localizedArtifact =
                item.kind === "artifact"
                  ? (localizedCollectibles.find(
                      (c) => c.id === item.artifact.id,
                    ) ?? item.artifact)
                  : null;

              const titleText =
                localizedQuest !== null
                  ? localizedQuest.title
                  : (localizedArtifact?.name ?? "");
              const xpAmount =
                item.kind === "quest"
                  ? item.quest.xpReward
                  : item.artifact.xpReward;
              const isAchievement =
                item.kind === "quest" && Boolean(item.quest.achievementLabel);

              const borderClass =
                item.kind === "artifact"
                  ? "border-turquoise/85"
                  : isAchievement
                    ? "border-lavender/90"
                    : "border-pixel-yellow/80";

              const categoryLabel =
                item.kind === "artifact"
                  ? t.rpg.toastArtifactTitle
                  : isAchievement
                    ? t.rpg.toastAchievementTitle
                    : t.rpg.toastQuestTitle;

              const categoryColorClass =
                item.kind === "artifact"
                  ? "text-turquoise"
                  : isAchievement
                    ? "text-lavender"
                    : "text-pixel-yellow";

              return (
                <div
                  key={item.key}
                  role="status"
                  className={`pointer-events-auto rounded-xs bg-midnight-navy/95 border ${borderClass} rpg-shadow px-2.5 py-2 flex items-center justify-between gap-2 ${
                    motionReduced
                      ? item.exiting
                        ? "opacity-0"
                        : "opacity-100"
                      : item.exiting
                        ? "opacity-0 -translate-y-1.5 transition-[opacity,transform] duration-180 ease-in"
                        : "animate-quest-toast-in transition-transform duration-180 ease-out"
                  }`}
                >
                  <div className="min-w-0 flex items-start gap-2">
                    {item.kind === "artifact" ? (
                      <CollectibleIcon
                        id={item.artifact.id}
                        className="mt-0.5 size-4 shrink-0"
                      />
                    ) : (
                      <svg
                        viewBox="0 0 12 12"
                        shapeRendering="crispEdges"
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0"
                      >
                        <rect
                          x="2"
                          y="1"
                          width="8"
                          height="2"
                          fill={isAchievement ? "#B197FC" : "#FFE66D"}
                        />
                        <rect
                          x="3"
                          y="3"
                          width="6"
                          height="3"
                          fill={isAchievement ? "#F783AC" : "#FFB84D"}
                        />
                        <rect
                          x="5"
                          y="6"
                          width="2"
                          height="2"
                          fill={isAchievement ? "#B197FC" : "#FFE66D"}
                        />
                        <rect x="3" y="8" width="6" height="2" fill="#38D9C5" />
                      </svg>
                    )}

                    <div className="min-w-0 flex flex-col gap-0.5">
                      <span
                        className={`font-label text-[11px] font-semibold uppercase leading-none ${categoryColorClass}`}
                      >
                        {categoryLabel}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-headline text-[13px] font-semibold text-warm-cream truncate">
                          {titleText}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 font-label text-xs leading-tight">
                        <span className="text-meadow-green font-bold">
                          +{xpAmount} XP
                        </span>
                        {localizedQuest?.achievementLabel && (
                          <span className="text-lavender font-semibold">
                            ★ {localizedQuest.achievementLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => startToastExit(item.key)}
                    aria-label={t.rpg.dismissToastAria(titleText)}
                    className={`relative inline-flex size-6 shrink-0 items-center justify-center rounded-xs text-on-surface-variant hover:bg-deep-blue hover:text-coral-red font-label text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow after:content-[''] after:absolute after:-inset-2.5 ${
                      motionReduced ? "transition-none" : "transition-colors duration-120"
                    }`}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>,
          document.body,
        )}

      {(mapOpen || hasOpenedMap) && (
        <WorldMapModal
          open={mapOpen}
          onClose={closeWorldMap}
          onResetProgress={handleResetProgress}
        />
      )}
    </RpgExplorationContext.Provider>
  );
}
