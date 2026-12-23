"use client";

import { useSyncExternalStore } from "react";

export type PortfolioTheme = "dark" | "pink";

export const THEME_STORAGE_KEY = "hilmy_portfolio_theme_v1";

const THEME_COLORS: Record<PortfolioTheme, string> = {
  dark: "#171B35",
  pink: "#FFF0F6",
};

let currentTheme: PortfolioTheme = "dark";
let isHydrated = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): PortfolioTheme {
  return currentTheme;
}

function getServerSnapshot(): PortfolioTheme {
  return "dark";
}

function parseTheme(raw: string | null): PortfolioTheme | null {
  if (raw === "dark" || raw === "pink") return raw;
  return null;
}

function syncDocumentTheme(theme: PortfolioTheme) {
  if (typeof document === "undefined") return;
  if (theme === "pink") {
    document.documentElement.dataset.theme = "pink";
  } else {
    delete document.documentElement.dataset.theme;
  }
  const themeColorMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (themeColorMeta) {
    themeColorMeta.content = THEME_COLORS[theme];
  }
}

/**
 * Hydrates persisted theme preference on the client after mount without
 * causing SSR hydration mismatches, and syncs across browser tabs.
 */
export function hydrateThemeStore(): () => void {
  if (typeof window === "undefined") return () => {};

  if (!isHydrated) {
    isHydrated = true;
    try {
      const saved = parseTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
      if (saved && saved !== currentTheme) {
        currentTheme = saved;
        notifyListeners();
      }
    } catch {
      // Ignore storage access errors in restricted browser contexts.
    }
    syncDocumentTheme(currentTheme);
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    const next = parseTheme(event.newValue) ?? "dark";
    if (next !== currentTheme) {
      currentTheme = next;
      syncDocumentTheme(currentTheme);
      notifyListeners();
    }
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener("storage", handleStorage);
  };
}

export function setPortfolioTheme(next: PortfolioTheme) {
  if (currentTheme === next) return;
  currentTheme = next;
  syncDocumentTheme(next);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota or private mode errors.
    }
  }
  notifyListeners();
}

export function togglePortfolioTheme() {
  setPortfolioTheme(currentTheme === "dark" ? "pink" : "dark");
}

export function usePortfolioTheme(): PortfolioTheme {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
