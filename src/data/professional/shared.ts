import {
  getAboutContent,
  getActivityContent,
  getCertificationContent,
  getContactContent,
  getExpertiseContent,
  getProjects,
} from "@/data/i18n/content";
import type { Locale } from "@/lib/i18n/locale-store";

/**
 * Shared Core adapter for Professional Mode sections. Re-exports localized
 * factual datasets directly from the portfolio's single source of truth
 * without duplicating project, skill, activity, certification, or contact records.
 */
export function getProfessionalAbout(locale: Locale) {
  return getAboutContent(locale);
}

export function getProfessionalSkills(locale: Locale) {
  return getExpertiseContent(locale);
}

export function getProfessionalProjects(locale: Locale) {
  return getProjects(locale);
}

export function getProfessionalActivities(locale: Locale) {
  return getActivityContent(locale);
}

export function getProfessionalCertifications(locale: Locale) {
  return getCertificationContent(locale);
}

export function getProfessionalContact(locale: Locale) {
  return getContactContent(locale);
}
