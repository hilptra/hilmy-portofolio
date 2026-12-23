import { contactContent } from "@/data/contact";
import {
  getAboutContent,
  getActivityContent,
  getCertificationContent,
  getExpertiseContent,
  getJourneyEntries,
  getProjects,
} from "@/data/i18n/content";
import type { Locale } from "@/lib/i18n/locale-store";

/**
 * Compiles curated, public-safe portfolio knowledge in the requested locale
 * directly from canonical `src/data` modules.
 */
export function buildPortfolioKnowledge(locale: Locale): string {
  const about = getAboutContent(locale);
  const expertise = getExpertiseContent(locale);
  const journeyEntries = getJourneyEntries(locale);
  const projects = getProjects(locale);
  const activity = getActivityContent(locale);
  const certification = getCertificationContent(locale);

  const profileSection = [
    "## Profile & Education",
    "- Name: Hilmy Putra",
    `- Role: ${about.sidebar.roleValue}`,
    `- Education: ${about.sidebar.educationValue}`,
    `- Focus: ${about.sidebar.explorationValue}`,
    `- Summary: ${about.paragraphs.join(" ")}`,
    `- Principles: ${about.principles.map((p) => `${p.title} (${p.summary})`).join("; ")}`,
  ].join("\n");

  const skillsSection = [
    "## Skills & Technologies",
    ...expertise.categories.map((cat) => {
      const items = cat.technologies
        .map((t) => {
          const usedIn =
            t.relatedProjects.length > 0
              ? ` [used in: ${t.relatedProjects.join(", ")}]`
              : "";
          return `${t.name} (${t.context})${usedIn}: ${t.description}`;
        })
        .join("\n  - ");
      return `- ${cat.label}:\n  - ${items}`;
    }),
  ].join("\n");

  const experienceSection = [
    "## Public Work Experience",
    ...journeyEntries.map((entry) => {
      const period = entry.period ? ` (${entry.period})` : "";
      const org =
        entry.id === "sqa-internship"
          ? "Confidential Internship Employer (do not name)"
          : entry.organization;
      return `- ${entry.title} — ${org}${period} [${entry.status}]: ${entry.description} Responsibilities: ${entry.details.join("; ")}.`;
    }),
  ].join("\n");

  const projectsSection = [
    "## Projects",
    ...projects.map((p) => {
      const links = [
        p.liveUrl ? `Live: ${p.liveUrl}` : null,
        p.repositoryUrl ? `Repo: ${p.repositoryUrl}` : null,
      ]
        .filter(Boolean)
        .join(" | ");
      return [
        `- ${p.title} (${p.category}, Status: ${p.status})`,
        `  Tech: ${p.technologies.join(", ")}`,
        `  Objective: ${p.objective}`,
        `  Features: ${p.features.join("; ")}`,
        `  Contribution: ${p.contribution}`,
        links ? `  Links: ${links}` : null,
      ]
        .filter(Boolean)
        .join("\n");
    }),
  ].join("\n");

  const activitySection = [
    "## Activities & Learning Milestones",
    ...activity.entries.map((a) => {
      const link = a.linkUrl ? ` | Link: ${a.linkUrl}` : "";
      return `- ${a.title} — ${a.organization} (${a.period}, ${a.category}): ${a.summary}${link}`;
    }),
  ].join("\n");

  const certificationSection = [
    "## Certifications",
    ...certification.entries.map((c) => {
      const meta = [
        c.credentialId ? `ID: ${c.credentialId}` : null,
        c.expiresAt ? `Expires: ${c.expiresAt}` : null,
        c.linkUrl ? `Verify: ${c.linkUrl}` : null,
      ]
        .filter(Boolean)
        .join(" | ");
      return `- ${c.title} — ${c.organization} (${c.period}): ${c.summary}${meta ? ` [${meta}]` : ""}`;
    }),
  ].join("\n");

  const contactSection = [
    "## Public Contact & Social Links",
    `- Email: ${contactContent.primaryEmail.value}`,
    ...contactContent.channels.map(
      (ch) => `- ${ch.label}: ${ch.value} (${ch.href})`,
    ),
  ].join("\n");

  return [
    profileSection,
    skillsSection,
    experienceSection,
    projectsSection,
    activitySection,
    certificationSection,
    contactSection,
  ].join("\n\n");
}
