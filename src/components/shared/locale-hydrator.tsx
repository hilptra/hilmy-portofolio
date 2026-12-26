"use client";

import { useEffect } from "react";
import {
  hydrateLocaleStore,
  setRouteSeoMetadata,
  type LocaleMetadataMap,
} from "@/lib/i18n/locale-store";

interface LocaleHydratorProps {
  routeMetadata?: LocaleMetadataMap;
  themeColor?: string;
}

/**
 * Lightweight client hydrator for persisted EN/ID locale preference,
 * route-scoped meta theme-color, and cross-tab storage synchronization
 * without coupling to RpgExplorationProvider.
 */
export function LocaleHydrator({
  routeMetadata,
  themeColor,
}: LocaleHydratorProps) {
  useEffect(() => {
    const cleanupLocale = hydrateLocaleStore();
    const cleanupMeta = routeMetadata
      ? setRouteSeoMetadata(routeMetadata)
      : undefined;

    if (themeColor) {
      const themeColorTags = document.querySelectorAll<HTMLMetaElement>(
        'meta[name="theme-color"]',
      );
      themeColorTags.forEach((tag) => {
        tag.content = themeColor;
      });
    }

    return () => {
      cleanupMeta?.();
      cleanupLocale();
    };
  }, [routeMetadata, themeColor]);

  return null;
}
