"use client";

import { useLocale, type Locale } from "@/lib/i18n/locale-store";

const SKIP_TO_CONTENT_LABELS: Record<Locale, string> = {
  en: "Skip to content",
  id: "Lewati ke konten",
};

export function SkipToContentLink() {
  const locale = useLocale();

  return (
    <a
      href="#main"
      className="fixed top-3 left-3 z-60 inline-flex min-h-11 items-center -translate-y-20 rounded-md border-2 border-[var(--skip-border)] bg-[var(--skip-bg)] px-4 py-2 font-sans text-sm font-semibold text-[var(--skip-fg)] shadow-md focus-visible:translate-y-0"
    >
      {SKIP_TO_CONTENT_LABELS[locale]}
    </a>
  );
}
