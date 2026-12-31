"use client";

import { useSyncExternalStore } from "react";
import { navItems, type SectionId } from "@/data/navigation";
import {
  HIDDEN_COLLECTIBLES,
  MAX_TOTAL_XP,
  RPG_QUESTS,
  type AchievementId,
  type CollectibleId,
  type HiddenCollectible,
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
  collectedIds: readonly CollectibleId[];
  talkedNpcIds: readonly string[];
}

const VALID_SECTION_IDS = new Set<string>(navItems.map((item) => item.id));
const VALID_QUEST_IDS = new Set<string>(RPG_QUESTS.map((quest) => quest.id));
const VALID_ACHIEVEMENT_IDS = new Set<string>(["realm-explorer"]);
const VALID_COLLECTIBLE_IDS = new Set<string>(
  HIDDEN_COLLECTIBLES.map((item) => item.id),
);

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
const artifactCollectListeners = new Set<
  (artifact: HiddenCollectible) => void
>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function notifyQuestUnlocks(quests: readonly RpgQuest[]) {
  if (quests.length === 0) return;
  questUnlockListeners.forEach((listener) => listener(quests));
}

function notifyArtifactCollect(artifact: HiddenCollectible) {
  artifactCollectListeners.forEach((listener) => listener(artifact));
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
  const collectedSet = new Set<CollectibleId>(
    state.collectedIds.filter((id) => VALID_COLLECTIBLE_IDS.has(id)),
  );

  for (const quest of RPG_QUESTS) {
    const isComplete = quest.requiredSections.every((id) => visitedSet.has(id));
    if (isComplete) {
      completedSet.add(quest.id);
      if (quest.achievementId) {
        achievementSet.add(quest.achievementId);
      }
    }
  }

  let questXp = 0;
  for (const quest of RPG_QUESTS) {
    if (completedSet.has(quest.id)) {
      questXp += quest.xpReward;
    }
  }

  let collectibleXp = 0;
  for (const item of HIDDEN_COLLECTIBLES) {
    if (collectedSet.has(item.id)) {
      collectibleXp += item.xpReward;
    }
  }

  const totalXp = Math.min(MAX_TOTAL_XP, Math.max(0, questXp + collectibleXp));

  return {
    version: SCHEMA_VERSION,
    visitedSections: Array.from(visitedSet),
    completedQuestIds: Array.from(completedSet),
    xp: totalXp,
    unlockedAchievements: Array.from(achievementSet),
    collectedIds: Array.from(collectedSet),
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
      collectedIds: uniqueStrings<CollectibleId>(
        record.collectedIds,
        VALID_COLLECTIBLE_IDS,
      ),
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
    a.completedQuestIds.every((val, i) => val === b.completedQuestIds[i]) &&
    a.unlockedAchievements.every(
      (val, i) => val === b.unlockedAchievements[i],
    ) &&
    a.collectedIds.every((val, i) => val === b.collectedIds[i]) &&
    a.talkedNpcIds.every((val, i) => val === b.talkedNpcIds[i])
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

export function subscribeArtifactCollects(
  listener: (artifact: HiddenCollectible) => void,
): () => void {
  artifactCollectListeners.add(listener);
  return () => {
    artifactCollectListeners.delete(listener);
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

/**
 * Claims a hidden collectible artifact once, recalculates total XP
 * deterministically, persists to localStorage, and emits a collect event.
 */
export function collectArtifact(collectibleId: CollectibleId): void {
  if (!VALID_COLLECTIBLE_IDS.has(collectibleId)) return;
  if (currentState.collectedIds.includes(collectibleId)) return;

  const artifact = HIDDEN_COLLECTIBLES.find(
    (item) => item.id === collectibleId,
  );
  if (!artifact) return;

  const nextState = reconcileQuests({
    ...currentState,
    collectedIds: [...currentState.collectedIds, collectibleId],
  });

  if (statesEqual(nextState, currentState)) return;
  currentState = nextState;
  persistState(currentState);
  notifyListeners();
  notifyArtifactCollect(artifact);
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

export function useIsSectionDiscovered(sectionId: SectionId): boolean {
  return useSyncExternalStore(
    subscribeExplorationStore,
    () => currentState.visitedSections.includes(sectionId),
    () => false,
  );
}

export function useVisitedSectionCount(): number {
  return useSyncExternalStore(
    subscribeExplorationStore,
    () => currentState.visitedSections.length,
    () => 0,
  );
}
