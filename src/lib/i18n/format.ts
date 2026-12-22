import type { Locale } from "./locale-store";

/**
 * Formats a YYYY-MM date using Intl.DateTimeFormat for the active locale
 * without mutating source date values.
 */
export function formatMonthYear(
  year: number,
  monthIndex1Based: number,
  locale: Locale,
): string {
  const date = new Date(Date.UTC(year, monthIndex1Based - 1, 1));
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/**
 * Formats a period range with optional "Present" / "Sekarang" end label.
 */
export function formatPeriodRange(
  startYear: number,
  startMonth: number,
  end: { year: number; month: number } | "present",
  locale: Locale,
): string {
  const startLabel = formatMonthYear(startYear, startMonth, locale);
  const endLabel =
    end === "present"
      ? locale === "id"
        ? "Sekarang"
        : "Present"
      : formatMonthYear(end.year, end.month, locale);
  return `${startLabel} – ${endLabel}`;
}
