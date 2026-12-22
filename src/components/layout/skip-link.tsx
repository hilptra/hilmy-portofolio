"use client";

import { useTranslations } from "@/lib/i18n/use-translations";

export function SkipToContentLink() {
  const { t } = useTranslations();

  return (
    <a
      href="#main"
      className="fixed top-3 left-3 z-60 -translate-y-20 rounded-sm border-2 border-warm-cream bg-pixel-yellow px-4 py-2 font-label text-sm font-semibold text-midnight-navy rpg-shadow focus-visible:translate-y-0"
    >
      {t.common.skipToContent}
    </a>
  );
}
