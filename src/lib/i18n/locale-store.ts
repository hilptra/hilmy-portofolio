"use client";

import { useSyncExternalStore } from "react";

export type Locale = "en" | "id";

export type LocaleSeoEntry = {
  title: string;
  description: string;
};

export type LocaleMetadataMap = Record<Locale, LocaleSeoEntry>;

export const LOCALE_STORAGE_KEY = "hilmy_portfolio_locale_v1";

const DEFAULT_SEO_METADATA: LocaleMetadataMap = {
  en: {
    title: "Hilmy Putra — Full-Stack Developer",
    description:
      "Personal portfolio of Hilmy Putra — Information Systems student and Full-Stack Developer building web applications and interactive digital experiences.",
  },
  id: {
    title: "Hilmy Putra — Full-Stack Developer",
    description:
      "Portfolio pribadi Hilmy Putra — Mahasiswa Sistem Informasi dan Full-Stack Developer yang membangun aplikasi web terstruktur dan pengalaman digital interaktif.",
  },
};

let currentLocale: Locale = "en";
let activeRouteMetadata: LocaleMetadataMap | null = null;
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

function getSnapshot(): Locale {
  return currentLocale;
}

function getServerSnapshot(): Locale {
  return "en";
}

function syncDocumentMetadata(locale: Locale) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale;
  const meta = (activeRouteMetadata ?? DEFAULT_SEO_METADATA)[locale];
  document.title = meta.title;
  const descriptionTag = document.querySelector<HTMLMetaElement>(
    'meta[name="description"]',
  );
  if (descriptionTag) {
    descriptionTag.content = meta.description;
  }
  const ogTitle = document.querySelector<HTMLMetaElement>(
    'meta[property="og:title"]',
  );
  if (ogTitle) {
    ogTitle.content = meta.title;
  }
  const ogDesc = document.querySelector<HTMLMetaElement>(
    'meta[property="og:description"]',
  );
  if (ogDesc) {
    ogDesc.content = meta.description;
  }
  const ogLocale = document.querySelector<HTMLMetaElement>(
    'meta[property="og:locale"]',
  );
  if (ogLocale) {
    ogLocale.content = locale === "id" ? "id_ID" : "en_US";
  }
}

function parseLocale(raw: string | null): Locale | null {
  if (raw === "en" || raw === "id") return raw;
  return null;
}

/**
 * Allows a route (such as /professional) to register localized metadata
 * so client-side locale switches update document title/description accurately
 * without reverting to RPG defaults. Returns a cleanup callback.
 */
export function setRouteSeoMetadata(
  metadata: LocaleMetadataMap | null,
): () => void {
  activeRouteMetadata = metadata;
  syncDocumentMetadata(currentLocale);
  return () => {
    if (activeRouteMetadata === metadata) {
      activeRouteMetadata = null;
    }
  };
}

/**
 * Hydrates persisted language preference on the client after mount without
 * causing SSR hydration mismatches, and syncs across browser tabs.
 */
export function hydrateLocaleStore(): () => void {
  if (typeof window === "undefined") return () => {};

  if (!isHydrated) {
    isHydrated = true;
    try {
      const saved = parseLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
      if (saved && saved !== currentLocale) {
        currentLocale = saved;
        notifyListeners();
      }
    } catch {
      // Ignore storage access errors in restricted browser contexts.
    }
  }
  syncDocumentMetadata(currentLocale);

  const onStorage = (event: StorageEvent) => {
    if (event.key !== LOCALE_STORAGE_KEY) return;
    const next = parseLocale(event.newValue) ?? "en";
    if (next !== currentLocale) {
      currentLocale = next;
      syncDocumentMetadata(next);
      notifyListeners();
    }
  };

  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("storage", onStorage);
  };
}

export function setLocale(next: Locale): void {
  if (currentLocale === next) {
    syncDocumentMetadata(next);
    return;
  }
  currentLocale = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota/privacy mode errors.
    }
  }
  syncDocumentMetadata(next);
  notifyListeners();
}

export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
