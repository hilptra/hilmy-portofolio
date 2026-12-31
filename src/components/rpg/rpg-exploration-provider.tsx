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
  type MutableRefObject,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  getHiddenCollectibles,
  getRpgQuests,
} from "@/data/i18n/rpg-content";
import { navItems, type SectionId } from "@/data/navigation";
import type { HiddenCollectible, RpgQuest } from "@/data/rpg-exploration";
import { hydrateLocaleStore } from "@/lib/i18n/locale-store";
import { hydrateThemeStore } from "@/lib/theme/theme-store";
import { useTranslations } from "@/lib/i18n/use-translations";
import {
  discoverSection,
  hydrateExplorationStore,
  resetExplorationProgress,
  subscribeArtifactCollects,
  subscribeQuestUnlocks,
  useExplorationState,
  type ExplorationState,
} from "@/lib/rpg/exploration-store";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";
import { CollectibleIcon } from "./collectible-icon";

const WorldMapModal = dynamic(
  () => import("./world-map-modal").then((mod) => mod.WorldMapModal),
  { ssr: false },
);

export interface RpgExplorationActions {
  openWorldMap: () => void;
  closeWorldMap: () => void;
  lockRealm: (sectionId: SectionId) => void;
  triggerWarpPulse: () => void;
  resetProgress: () => void;
}

export interface RpgExplorationStateValue {
  snapshot: ExplorationState;
  mapOpen: boolean;
}

export interface RpgExplorationContextValue
  extends RpgExplorationActions,
    RpgExplorationStateValue {
  activeSection: SectionId;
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
const WARP_PULSE_DURATION_MS = 240;
const TOAST_STAY_MS = 3100;
const TOAST_EXIT_MS = 180;

interface ActiveSectionStore {
  getSnapshot: () => SectionId;
  subscribe: (listener: () => void) => () => void;
  setActive: (next: SectionId | ((prev: SectionId) => SectionId)) => void;
}

function createActiveSectionStore(initial: SectionId): ActiveSectionStore {
  let current: SectionId = initial;
  const listeners = new Set<() => void>();

  return {
    getSnapshot: () => current,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setActive: (next) => {
      const resolved = typeof next === "function" ? next(current) : next;
      if (resolved === current) return;
      current = resolved;
      listeners.forEach((listener) => listener());
    },
  };
}

const RpgExplorationActionsContext =
  createContext<RpgExplorationActions | null>(null);
const RpgActiveSectionStoreContext =
  createContext<ActiveSectionStore | null>(null);
const RpgExplorationStateContext =
  createContext<RpgExplorationStateValue | null>(null);

export function useRpgExplorationActions(): RpgExplorationActions {
  const ctx = useContext(RpgExplorationActionsContext);
  if (!ctx) {
    throw new Error(
      "useRpgExplorationActions must be used inside RpgExplorationProvider",
    );
  }
  return ctx;
}

export function useRpgActiveSection(): SectionId {
  const store = useContext(RpgActiveSectionStoreContext);
  if (!store) {
    throw new Error(
      "useRpgActiveSection must be used inside RpgExplorationProvider",
    );
  }
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => "home" as SectionId,
  );
}

export function useIsRealmActive(sectionId: SectionId): boolean {
  const store = useContext(RpgActiveSectionStoreContext);
  if (!store) {
    throw new Error(
      "useIsRealmActive must be used inside RpgExplorationProvider",
    );
  }
  return useSyncExternalStore(
    store.subscribe,
    () => store.getSnapshot() === sectionId,
    () => sectionId === "home",
  );
}

export function useRpgExplorationState(): RpgExplorationStateValue {
  const ctx = useContext(RpgExplorationStateContext);
  if (!ctx) {
    throw new Error(
      "useRpgExplorationState must be used inside RpgExplorationProvider",
    );
  }
  return ctx;
}

export function useRpgExploration(): RpgExplorationContextValue {
  const actions = useRpgExplorationActions();
  const state = useRpgExplorationState();
  const activeSection = useRpgActiveSection();

  return useMemo(
    () => ({
      ...state,
      activeSection,
      ...actions,
    }),
    [state, activeSection, actions],
  );
}

const VALID_SECTION_SET = new Set<string>(navItems.map((item) => item.id));
const SCROLL_IDLE_RELEASE_MS = 140;
const SCROLL_LOCK_MAX_MS = 1400;
const SCROLL_KEYS = new Set([
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Home",
  "End",
  " ",
  "Spacebar",
]);

function pickMostVisibleSection(visible: ReadonlySet<SectionId>): SectionId | null {
  if (visible.size === 0) return null;
  if (visible.size === 1) {
    return visible.values().next().value ?? null;
  }

  const bandTop = window.innerHeight * 0.2;
  const bandBottom = window.innerHeight * 0.5;
  let bestId: SectionId | null = null;
  let bestOverlap = -1;

  for (const item of navItems) {
    if (!visible.has(item.id)) continue;
    const el = document.getElementById(item.id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    const overlap = Math.max(
      0,
      Math.min(rect.bottom, bandBottom) - Math.max(rect.top, bandTop),
    );
    if (overlap > bestOverlap) {
      bestOverlap = overlap;
      bestId = item.id;
    }
  }

  return bestId;
}

function RpgExplorationStateBridge({
  mapOpen,
  children,
}: {
  mapOpen: boolean;
  children: ReactNode;
}) {
  const snapshot = useExplorationState();
  const stateValue = useMemo<RpgExplorationStateValue>(
    () => ({ snapshot, mapOpen }),
    [snapshot, mapOpen],
  );

  return (
    <RpgExplorationStateContext.Provider value={stateValue}>
      {children}
    </RpgExplorationStateContext.Provider>
  );
}

interface FeedbackBridge {
  triggerWarpPulse: () => void;
  clearToasts: () => void;
}

function ExplorationFeedbackOverlay({
  bridgeRef,
}: {
  bridgeRef: MutableRefObject<FeedbackBridge | null>;
}) {
  const motionReduced = useRpgMotionDisabled();
  const { locale, t } = useTranslations();

  const [warpPulseKey, setWarpPulseKey] = useState(0);
  const [toasts, setToasts] = useState<ExplorationToastItem[]>([]);
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const motionReducedRef = useRef(false);
  const warpPulseTimerRef = useRef<number | null>(null);
  const nextKeyRef = useRef(1);
  const timersMapRef = useRef<
    Map<number, { stay?: number; exit?: number }>
  >(new Map());

  useEffect(() => {
    motionReducedRef.current = motionReduced;
  }, [motionReduced]);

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

  useEffect(() => {
    const unsubscribeQuests = subscribeQuestUnlocks((newlyCompleted) => {
      enqueueToasts(
        newlyCompleted.map((quest) => ({ kind: "quest" as const, quest })),
      );
    });
    const unsubscribeArtifacts = subscribeArtifactCollects((artifact) => {
      enqueueToasts([{ kind: "artifact" as const, artifact }]);
    });

    bridgeRef.current = {
      triggerWarpPulse: () => {
        if (motionReducedRef.current) return;
        if (warpPulseTimerRef.current !== null) {
          window.clearTimeout(warpPulseTimerRef.current);
          warpPulseTimerRef.current = null;
        }
        setWarpPulseKey((k) => k + 1);
        warpPulseTimerRef.current = window.setTimeout(() => {
          setWarpPulseKey(0);
          warpPulseTimerRef.current = null;
        }, WARP_PULSE_DURATION_MS);
      },
      clearToasts: () => {
        timersMapRef.current.forEach((entry) => {
          if (entry.stay !== undefined) window.clearTimeout(entry.stay);
          if (entry.exit !== undefined) window.clearTimeout(entry.exit);
        });
        timersMapRef.current.clear();
        setToasts([]);
      },
    };

    const timersMap = timersMapRef.current;
    return () => {
      bridgeRef.current = null;
      if (warpPulseTimerRef.current !== null) {
        window.clearTimeout(warpPulseTimerRef.current);
        warpPulseTimerRef.current = null;
      }
      unsubscribeQuests();
      unsubscribeArtifacts();
      timersMap.forEach((entry) => {
        if (entry.stay !== undefined) window.clearTimeout(entry.stay);
        if (entry.exit !== undefined) window.clearTimeout(entry.exit);
      });
      timersMap.clear();
    };
  }, [bridgeRef, enqueueToasts]);

  const localizedQuests = useMemo(() => getRpgQuests(locale), [locale]);
  const localizedCollectibles = useMemo(
    () => getHiddenCollectibles(locale),
    [locale],
  );
  const visibleToasts = toasts.slice(-MAX_VISIBLE_TOASTS);

  return (
    <>
      {isClient &&
        warpPulseKey > 0 &&
        !motionReduced &&
        createPortal(
          <div
            key={warpPulseKey}
            aria-hidden="true"
            className="rpg-warp-pulse pointer-events-none fixed inset-0 z-50"
          />,
          document.body,
        )}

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
                        <span className="font-body text-[13px] font-semibold text-warm-cream truncate">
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
    </>
  );
}

export function RpgExplorationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const motionReduced = useRpgMotionDisabled();
  const [mapOpen, setMapOpen] = useState(false);
  const [hasOpenedMap, setHasOpenedMap] = useState(false);

  const [activeSectionStore] = useState(() => createActiveSectionStore("home"));

  const motionReducedRef = useRef(false);
  const lockedRealmRef = useRef<{ id: SectionId } | null>(null);
  const startLockRef = useRef<(id: SectionId) => void>(() => {});
  const feedbackBridgeRef = useRef<FeedbackBridge | null>(null);

  useEffect(() => {
    motionReducedRef.current = motionReduced;
  }, [motionReduced]);

  // Hydrate stores and observe all 8 sections
  useEffect(() => {
    const cleanupLocale = hydrateLocaleStore();
    const cleanupTheme = hydrateThemeStore();
    const cleanupStorage = hydrateExplorationStore();

    const visibleSections = new Set<SectionId>();
    let idleTimer: number | null = null;
    let maxTimer: number | null = null;
    let scrollRafId = 0;

    const cancelScheduledScrollSync = () => {
      if (scrollRafId !== 0) {
        window.cancelAnimationFrame(scrollRafId);
        scrollRafId = 0;
      }
    };

    const clearLockTimers = () => {
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
        idleTimer = null;
      }
      if (maxTimer !== null) {
        window.clearTimeout(maxTimer);
        maxTimer = null;
      }
    };

    const syncActiveRealm = () => {
      cancelScheduledScrollSync();
      if (lockedRealmRef.current) return;

      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 24
      ) {
        discoverSection("contact");
        activeSectionStore.setActive("contact");
        return;
      }

      const nextActive = pickMostVisibleSection(visibleSections);
      if (nextActive) {
        activeSectionStore.setActive(nextActive);
      }
    };

    const scheduleScrollSync = () => {
      if (scrollRafId !== 0) return;
      scrollRafId = window.requestAnimationFrame(() => {
        scrollRafId = 0;
        syncActiveRealm();
      });
    };

    const releaseLock = (shouldSync: boolean) => {
      const target = lockedRealmRef.current;
      if (!target) {
        clearLockTimers();
        return;
      }
      lockedRealmRef.current = null;
      clearLockTimers();
      if (shouldSync) {
        syncActiveRealm();
      }
    };

    const scheduleIdleRelease = () => {
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
      }
      idleTimer = window.setTimeout(() => {
        releaseLock(true);
      }, SCROLL_IDLE_RELEASE_MS);
    };

    const startLock = (id: SectionId) => {
      if (!VALID_SECTION_SET.has(id)) return;
      activeSectionStore.setActive(id);
      discoverSection(id);

      if (motionReducedRef.current) {
        lockedRealmRef.current = null;
        clearLockTimers();
        return;
      }

      lockedRealmRef.current = { id };
      clearLockTimers();
      scheduleIdleRelease();
      maxTimer = window.setTimeout(() => {
        releaseLock(true);
      }, SCROLL_LOCK_MAX_MS);
    };

    startLockRef.current = startLock;

    const syncFromHash = (fromHashChange: boolean) => {
      const hash = window.location.hash.slice(1);
      if (hash === "") {
        if (fromHashChange) {
          startLock("home");
        } else {
          syncActiveRealm();
        }
        return;
      }
      if (VALID_SECTION_SET.has(hash)) {
        if (fromHashChange) {
          startLock(hash as SectionId);
        } else {
          activeSectionStore.setActive(hash as SectionId);
          discoverSection(hash as SectionId);
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (!VALID_SECTION_SET.has(id)) continue;
          const sectionId = id as SectionId;
          if (entry.isIntersecting) {
            visibleSections.add(sectionId);
            if (!lockedRealmRef.current) {
              discoverSection(sectionId);
            }
          } else {
            visibleSections.delete(sectionId);
          }
        }
        if (!lockedRealmRef.current) {
          syncActiveRealm();
        }
      },
      { threshold: 0, rootMargin: "-20% 0px -50% 0px" },
    );

    for (const item of navItems) {
      const sectionEl = document.getElementById(item.id);
      if (sectionEl) {
        observer.observe(sectionEl);
      }
    }

    const onScroll = () => {
      if (lockedRealmRef.current) {
        scheduleIdleRelease();
        return;
      }
      scheduleScrollSync();
    };

    const onScrollEnd = () => {
      if (lockedRealmRef.current) {
        releaseLock(true);
      }
    };

    const onManualTakeover = () => {
      if (lockedRealmRef.current) {
        releaseLock(true);
      }
    };

    const onKeyScroll = (event: KeyboardEvent) => {
      if (!lockedRealmRef.current || !SCROLL_KEYS.has(event.key)) return;
      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target.isContentEditable
        ) {
          return;
        }
        if (
          (event.key === " " || event.key === "Spacebar") &&
          (tag === "A" ||
            tag === "BUTTON" ||
            target.getAttribute("role") === "button")
        ) {
          return;
        }
      }
      releaseLock(true);
    };

    const onHashChange = () => syncFromHash(true);

    const initialFrame = window.requestAnimationFrame(() => {
      syncFromHash(false);
    });
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd, { passive: true });
    window.addEventListener("wheel", onManualTakeover, { passive: true });
    window.addEventListener("touchstart", onManualTakeover, { passive: true });
    window.addEventListener("keydown", onKeyScroll);

    return () => {
      window.cancelAnimationFrame(initialFrame);
      cancelScheduledScrollSync();
      clearLockTimers();
      lockedRealmRef.current = null;
      startLockRef.current = () => {};
      observer.disconnect();
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("wheel", onManualTakeover);
      window.removeEventListener("touchstart", onManualTakeover);
      window.removeEventListener("keydown", onKeyScroll);
      cleanupStorage();
      cleanupTheme();
      cleanupLocale();
    };
  }, [activeSectionStore]);

  const openWorldMap = useCallback(() => {
    setHasOpenedMap(true);
    setMapOpen(true);
  }, []);
  const closeWorldMap = useCallback(() => setMapOpen(false), []);
  const lockRealm = useCallback((sectionId: SectionId) => {
    startLockRef.current(sectionId);
  }, []);

  const triggerWarpPulse = useCallback(() => {
    feedbackBridgeRef.current?.triggerWarpPulse();
  }, []);

  const handleResetProgress = useCallback(() => {
    feedbackBridgeRef.current?.clearToasts();
    resetExplorationProgress();
  }, []);

  const actionsValue = useMemo<RpgExplorationActions>(
    () => ({
      openWorldMap,
      closeWorldMap,
      lockRealm,
      triggerWarpPulse,
      resetProgress: handleResetProgress,
    }),
    [
      openWorldMap,
      closeWorldMap,
      lockRealm,
      triggerWarpPulse,
      handleResetProgress,
    ],
  );

  return (
    <RpgExplorationActionsContext.Provider value={actionsValue}>
      <RpgActiveSectionStoreContext.Provider value={activeSectionStore}>
        <RpgExplorationStateBridge mapOpen={mapOpen}>
          {children}

          <ExplorationFeedbackOverlay bridgeRef={feedbackBridgeRef} />

          {(mapOpen || hasOpenedMap) && (
            <WorldMapModal
              open={mapOpen}
              onClose={closeWorldMap}
              onResetProgress={handleResetProgress}
            />
          )}
        </RpgExplorationStateBridge>
      </RpgActiveSectionStoreContext.Provider>
    </RpgExplorationActionsContext.Provider>
  );
}
