"use client";

import { useSyncExternalStore } from "react";
import { navItems, type SectionId } from "@/data/navigation";
import {
  RPG_QUESTS,
  type AchievementId,
  type QuestId,
  type RpgQuest,
} from "@/data/rpg-exploration";

export const EXPLORATION_STORAGE_KEY = "hilmy_rpg_progress_v1";
const SCHEMA_VERSION = 1;

export interface ExplorationState {
  version: typeof SCHEMA_VERSION;
  visitedSections: readonly SectionId[];
  completedQuestIds: readonly QuestId[];
  xp: number;
  unlockedAchievements: readonly AchievementId[];
  collectedIds: readonly string[];
  talkedNpcIds: readonly string[];
}

const VALID_SECTION_IDS = new Set<string>(navItems.map((item) => item.id));
const VALID_QUEST_IDS = new Set<string>(RPG_QUESTS.map((quest) => quest.id));
const VALID_ACHIEVEMENT_IDS = new Set<string>(["realm-explorer"]);

const INITIAL_STATE: ExplorationState = {
  version: SCHEMA_VERSION,
  visitedSections: [],
  completedQuestIds: [],
  xp: 0,
  unlockedAchievements: [],
  collectedIds: [],
  talkedNpcIds: [],
};

let currentState: ExplorationState = INITIAL_STATE;
let isHydrated = false;
const listeners = new Set<() => void>();
const questUnlockListeners = new Set<(quests: readonly RpgQuest[]) => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function notifyQuestUnlocks(quests: readonly RpgQuest[]) {
  if (quests.length === 0) return;
  questUnlockListeners.forEach((listener) => listener(quests));
}

function uniqueStrings<T extends string>(
  input: unknown,
  allowed?: Set<string>,
): T[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<T>();
  for (const item of input) {
    if (typeof item !== "string") continue;
    if (allowed && !allowed.has(item)) continue;
    seen.add(item as T);
  }
  return Array.from(seen);
}

/**
 * Reconciles completed quests, XP, and achievements deterministically from
 * visited sections so rewards can never be duplicated or drift out of sync.
 */
function reconcileQuests(state: ExplorationState): ExplorationState {
  const visitedSet = new Set<SectionId>(state.visitedSections);
  const completedSet = new Set<QuestId>(state.completedQuestIds);
  const achievementSet = new Set<AchievementId>(state.unlockedAchievements);

  for (const quest of RPG_QUESTS) {
    const isComplete = quest.requiredSections.every((id) => visitedSet.has(id));
    if (isComplete) {
      completedSet.add(quest.id);
      if (quest.achievementId) {
        achievementSet.add(quest.achievementId);
      }
    }
  }

  let nextXp = 0;
  for (const quest of RPG_QUESTS) {
    if (completedSet.has(quest.id)) {
      nextXp += quest.xpReward;
    }
  }

  return {
    version: SCHEMA_VERSION,
    visitedSections: Array.from(visitedSet),
    completedQuestIds: Array.from(completedSet),
    xp: Math.max(0, nextXp),
    unlockedAchievements: Array.from(achievementSet),
    collectedIds: [...state.collectedIds],
    talkedNpcIds: [...state.talkedNpcIds],
  };
}

function parseStoredState(raw: string): ExplorationState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const record = parsed as Record<string, unknown>;
    if (record.version !== SCHEMA_VERSION) return null;

    const candidate: ExplorationState = {
      version: SCHEMA_VERSION,
      visitedSections: uniqueStrings<SectionId>(
        record.visitedSections,
        VALID_SECTION_IDS,
      ),
      completedQuestIds: uniqueStrings<QuestId>(
        record.completedQuestIds,
        VALID_QUEST_IDS,
      ),
      xp:
        typeof record.xp === "number" &&
        Number.isFinite(record.xp) &&
        record.xp >= 0
          ? Math.floor(record.xp)
          : 0,
      unlockedAchievements: uniqueStrings<AchievementId>(
        record.unlockedAchievements,
        VALID_ACHIEVEMENT_IDS,
      ),
      collectedIds: uniqueStrings<string>(record.collectedIds),
      talkedNpcIds: uniqueStrings<string>(record.talkedNpcIds),
    };

    return reconcileQuests(candidate);
  } catch {
    return null;
  }
}

function persistState(state: ExplorationState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(EXPLORATION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Graceful in-memory fallback when localStorage is blocked or unavailable.
  }
}

function statesEqual(a: ExplorationState, b: ExplorationState): boolean {
  return (
    a.xp === b.xp &&
    a.visitedSections.length === b.visitedSections.length &&
    a.completedQuestIds.length === b.completedQuestIds.length &&
    a.unlockedAchievements.length === b.unlockedAchievements.length &&
    a.collectedIds.length === b.collectedIds.length &&
    a.talkedNpcIds.length === b.talkedNpcIds.length &&
    a.visitedSections.every((val, i) => val === b.visitedSections[i]) &&
    a.completedQuestIds.every((val, i) => val === b.completedQuestIds[i])
  );
}

export function getExplorationSnapshot(): ExplorationState {
  return currentState;
}

export function getExplorationServerSnapshot(): ExplorationState {
  return INITIAL_STATE;
}

export function subscribeExplorationStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function subscribeQuestUnlocks(
  listener: (quests: readonly RpgQuest[]) => void,
): () => void {
  questUnlockListeners.add(listener);
  return () => {
    questUnlockListeners.delete(listener);
  };
}

/**
 * Hydrates state from localStorage safely after client mount and attaches
 * cross-tab synchronization via the `storage` event. Returns a cleanup callback.
 */
export function hydrateExplorationStore(): () => void {
  if (typeof window === "undefined") return () => {};

  if (!isHydrated) {
    isHydrated = true;
    try {
      const raw = window.localStorage.getItem(EXPLORATION_STORAGE_KEY);
      if (raw) {
        const parsed = parseStoredState(raw);
        if (parsed && !statesEqual(parsed, currentState)) {
          currentState = parsed;
          notifyListeners();
        }
      }
    } catch {
      // Ignore blocked storage; continue with in-memory state.
    }
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key !== EXPLORATION_STORAGE_KEY) return;
    if (event.newValue === null) {
      if (!statesEqual(INITIAL_STATE, currentState)) {
        currentState = INITIAL_STATE;
        notifyListeners();
      }
      return;
    }
    const parsed = parseStoredState(event.newValue);
    if (parsed && !statesEqual(parsed, currentState)) {
      currentState = parsed;
      notifyListeners();
    }
  };

  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Marks a section as discovered once and awards any newly unlocked quest XP
 * without ever double-rewarding repeated visits.
 */
export function discoverSection(sectionId: SectionId): void {
  if (!VALID_SECTION_IDS.has(sectionId)) return;
  if (currentState.visitedSections.includes(sectionId)) return;

  const prevCompleted = new Set(currentState.completedQuestIds);
  const nextState = reconcileQuests({
    ...currentState,
    visitedSections: [...currentState.visitedSections, sectionId],
  });

  if (statesEqual(nextState, currentState)) return;
  currentState = nextState;
  persistState(currentState);
  notifyListeners();

  const newlyCompleted = RPG_QUESTS.filter(
    (quest) =>
      !prevCompleted.has(quest.id) &&
      nextState.completedQuestIds.includes(quest.id),
  );
  notifyQuestUnlocks(newlyCompleted);
}

export function resetExplorationProgress(): void {
  if (statesEqual(INITIAL_STATE, currentState)) return;
  currentState = INITIAL_STATE;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(EXPLORATION_STORAGE_KEY);
    } catch {
      // Ignore blocked storage.
    }
  }
  notifyListeners();
}

export function useExplorationState(): ExplorationState {
  return useSyncExternalStore(
    subscribeExplorationStore,
    getExplorationSnapshot,
    getExplorationServerSnapshot,
  );
}
