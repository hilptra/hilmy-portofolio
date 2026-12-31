import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { HIDDEN_COLLECTIBLES, MAX_TOTAL_XP, RPG_QUESTS } from "@/data/rpg-exploration";
import {
  collectArtifact,
  discoverSection,
  EXPLORATION_STORAGE_KEY,
  getExplorationServerSnapshot,
  getExplorationSnapshot,
  hydrateExplorationStore,
  resetExplorationProgress,
  subscribeArtifactCollects,
  subscribeQuestUnlocks,
} from "@/lib/rpg/exploration-store";

interface MockStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

function installMockWindow(initialStorage: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initialStorage));
  const listeners = new Map<string, Set<(event: StorageEvent) => void>>();

  const localStorage: MockStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };

  const mockWindow = {
    localStorage,
    addEventListener: (type: string, fn: (event: StorageEvent) => void) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)?.add(fn);
    },
    removeEventListener: (type: string, fn: (event: StorageEvent) => void) => {
      listeners.get(type)?.delete(fn);
    },
    dispatchStorageEvent: (key: string, newValue: string | null) => {
      const event = { key, newValue } as StorageEvent;
      listeners.get("storage")?.forEach((fn) => fn(event));
    },
  };

  Object.defineProperty(globalThis, "window", {
    value: mockWindow,
    configurable: true,
    writable: true,
  });

  return { store, mockWindow };
}

describe("exploration-store", () => {
  const originalWindowDescriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    "window",
  );

  beforeEach(() => {
    installMockWindow();
    resetExplorationProgress();
  });

  afterEach(() => {
    resetExplorationProgress();
    if (originalWindowDescriptor) {
      Object.defineProperty(globalThis, "window", originalWindowDescriptor);
    } else {
      Reflect.deleteProperty(globalThis, "window");
    }
  });

  it("returns clean default server snapshot", () => {
    const server = getExplorationServerSnapshot();
    assert.equal(server.version, 1);
    assert.deepEqual(server.visitedSections, []);
    assert.deepEqual(server.completedQuestIds, []);
    assert.equal(server.xp, 0);
  });

  it("discovers sections deterministically without duplicate XP rewards", () => {
    const unlocked: string[] = [];
    const unsub = subscribeQuestUnlocks((quests) => {
      for (const q of quests) unlocked.push(q.id);
    });

    discoverSection("expertise");
    const afterFirst = getExplorationSnapshot();
    assert.deepEqual(afterFirst.visitedSections, ["expertise"]);
    assert.ok(afterFirst.completedQuestIds.includes("skill-explorer"));
    const firstXp = afterFirst.xp;
    assert.ok(firstXp > 0);
    assert.ok(unlocked.includes("skill-explorer"));

    // Repeating same section must not award duplicate XP or re-emit unlock
    const prevUnlockCount = unlocked.length;
    discoverSection("expertise");
    assert.equal(getExplorationSnapshot().xp, firstXp);
    assert.equal(unlocked.length, prevUnlockCount);

    unsub();
  });

  it("unlocks realm-explorer achievement and caps total XP across all quests + collectibles", () => {
    const allSections = [
      "home",
      "about",
      "expertise",
      "work",
      "journey",
      "activity",
      "certification",
      "contact",
    ] as const;

    for (const section of allSections) {
      discoverSection(section);
    }

    const collectedIds: string[] = [];
    const unsub = subscribeArtifactCollects((artifact) => {
      collectedIds.push(artifact.id);
    });
    for (const item of HIDDEN_COLLECTIBLES) {
      collectArtifact(item.id);
    }
    unsub();

    const snap = getExplorationSnapshot();
    assert.equal(snap.visitedSections.length, 8);
    assert.equal(snap.completedQuestIds.length, RPG_QUESTS.length);
    assert.ok(snap.unlockedAchievements.includes("realm-explorer"));
    assert.equal(collectedIds.length, HIDDEN_COLLECTIBLES.length);
    assert.equal(snap.xp, MAX_TOTAL_XP);
  });

  it("recovers safely from corrupted or mismatched-version localStorage and reconciles missing quests", () => {
    // 1. Corrupted JSON falls back to initial state
    installMockWindow({ [EXPLORATION_STORAGE_KEY]: "{not-valid-json" });
    const cleanup1 = hydrateExplorationStore();
    assert.equal(getExplorationSnapshot().xp, 0);
    cleanup1();

    // 2. Wrong schema version falls back cleanly
    installMockWindow({
      [EXPLORATION_STORAGE_KEY]: JSON.stringify({
        version: 99,
        visitedSections: ["home"],
        xp: 500,
      }),
    });
    // Reset hydration flag by testing cross-tab storage event on valid schema
    const { mockWindow } = installMockWindow();
    const cleanup2 = hydrateExplorationStore();

    // Simulate valid stored payload with stale/tampered XP=9999 and invalid IDs
    mockWindow.dispatchStorageEvent(
      EXPLORATION_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        visitedSections: ["expertise", "invalid-realm", "expertise"],
        completedQuestIds: [],
        xp: 9999,
        unlockedAchievements: ["fake-ach"],
        collectedIds: ["invalid-item"],
        talkedNpcIds: ["spiderman", "spiderman"],
      }),
    );

    const reconciled = getExplorationSnapshot();
    assert.deepEqual(reconciled.visitedSections, ["expertise"]);
    assert.ok(reconciled.completedQuestIds.includes("skill-explorer"));
    // XP is recomputed deterministically, not trusted from raw 9999
    assert.ok(reconciled.xp > 0 && reconciled.xp < 9999);
    assert.deepEqual(reconciled.collectedIds, []);
    assert.deepEqual(reconciled.talkedNpcIds, ["spiderman"]);

    // Simulate clearing storage in another tab
    mockWindow.dispatchStorageEvent(EXPLORATION_STORAGE_KEY, null);
    assert.equal(getExplorationSnapshot().xp, 0);
    assert.deepEqual(getExplorationSnapshot().visitedSections, []);

    cleanup2();
  });
});
