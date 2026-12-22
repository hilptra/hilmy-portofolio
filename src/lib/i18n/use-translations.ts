"use client";

import { UI_DICTIONARY, type UiDictionary } from "@/data/i18n/ui";
import { useLocale, type Locale } from "@/lib/i18n/locale-store";

export function useTranslations(): {
  locale: Locale;
  t: UiDictionary;
} {
  const locale = useLocale();
  return {
    locale,
    t: UI_DICTIONARY[locale],
  };
}
