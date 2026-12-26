import type { JourneyType } from "@/data/journey";
import { getJourneyEntries } from "@/data/i18n/content";
import { formatPeriodRange } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locale-store";

export interface ProfessionalExperienceItem {
  kind: "experience";
  id: string;
  index: string;
  role: string;
  organization: string;
  period: string;
  category: JourneyType;
  status: string;
  isCurrent: boolean;
  summary: string;
  highlights: readonly string[];
}

export interface ProfessionalEducationItem {
  kind: "education";
  id: string;
  institution: string;
  degree: string;
  period: string;
  status: string;
  isCurrent: boolean;
  gpa: string;
  summary: string;
}

export type ProfessionalTimelineItem =
  | ProfessionalExperienceItem
  | ProfessionalEducationItem;

function normalizeExperienceStatus(
  rawStatus: string,
  featured: boolean | undefined,
  locale: Locale,
): { status: string; isCurrent: boolean } {
  const normalized = rawStatus.trim().toUpperCase();
  const isCurrent =
    Boolean(featured) ||
    normalized === "ACTIVE QUEST" ||
    normalized === "QUEST AKTIF";

  if (isCurrent) {
    return {
      status: locale === "id" ? "Sedang Berjalan" : "Current",
      isCurrent: true,
    };
  }

  return {
    status: locale === "id" ? "Selesai" : "Completed",
    isCurrent: false,
  };
}

/**
 * Maps verified work experiences from the shared Journey data source into
 * non-RPG timeline items while keeping all dates, roles, and facts intact.
 */
export function getProfessionalExperience(
  locale: Locale,
): readonly ProfessionalExperienceItem[] {
  return getJourneyEntries(locale).map((entry) => {
    const { status, isCurrent } = normalizeExperienceStatus(
      entry.status,
      entry.featured,
      locale,
    );

    return {
      kind: "experience",
      id: entry.id,
      index: entry.index,
      role: entry.title,
      organization: entry.organization,
      period: entry.period ?? status,
      category: entry.type,
      status,
      isCurrent,
      summary: entry.description,
      highlights: entry.details,
    };
  });
}

/**
 * Structured education record grounded in the verified academic facts from About
 * without parsing the sidebar display string.
 */
export function getProfessionalEducation(
  locale: Locale,
): readonly ProfessionalEducationItem[] {
  return [
    {
      kind: "education",
      id: "ubsi-information-systems",
      institution: "Universitas Bina Sarana Informatika",
      degree:
        locale === "id"
          ? "Mahasiswa S1 Sistem Informasi"
          : "Undergraduate in Information Systems",
      period: formatPeriodRange(2023, 9, "present", locale),
      status: locale === "id" ? "Sedang Berjalan" : "Ongoing",
      isCurrent: true,
      gpa: "3.68 / 4.00",
      summary:
        locale === "id"
          ? "Fokus pada pengembangan web full-stack, arsitektur perangkat lunak yang terstruktur, serta kerja kolaboratif melalui studi akademik dan proyek nyata."
          : "Focusing on full-stack web development, structured software architecture, and collaborative engineering through coursework and applied projects.",
    },
  ];
}

/**
 * Combined timeline feed (work experiences followed by formal education)
 * for Section 5 (Experience & Education).
 */
export function getProfessionalTimeline(
  locale: Locale,
): readonly ProfessionalTimelineItem[] {
  return [
    ...getProfessionalExperience(locale),
    ...getProfessionalEducation(locale),
  ];
}
