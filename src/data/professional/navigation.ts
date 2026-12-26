import type { Locale } from "@/lib/i18n/locale-store";

export const professionalNavItems = [
  { id: "home" },
  { id: "about" },
  { id: "projects" },
  { id: "skills" },
  { id: "experience" },
  { id: "activities" },
  { id: "certifications" },
  { id: "contact" },
] as const;

export type ProfessionalSectionId =
  (typeof professionalNavItems)[number]["id"];

const NAV_LABELS: Record<Locale, Record<ProfessionalSectionId, string>> = {
  en: {
    home: "Home",
    about: "About",
    skills: "Skills",
    projects: "Projects",
    experience: "Experience",
    activities: "Activities",
    certifications: "Certifications",
    contact: "Contact",
  },
  id: {
    home: "Beranda",
    about: "Tentang",
    skills: "Keahlian",
    projects: "Proyek",
    experience: "Pengalaman",
    activities: "Aktivitas",
    certifications: "Sertifikasi",
    contact: "Kontak",
  },
};

export interface ProfessionalNavLink {
  id: ProfessionalSectionId;
  href: `#${ProfessionalSectionId}`;
  label: string;
}

/**
 * Returns localized section anchor items for Professional Mode navigation
 * without coupling to RPG realm definitions.
 */
export function getProfessionalNavItems(
  locale: Locale,
): readonly ProfessionalNavLink[] {
  const labels = NAV_LABELS[locale];
  return professionalNavItems.map((item) => ({
    id: item.id,
    href: `#${item.id}`,
    label: labels[item.id],
  }));
}
