export interface JourneyEntry {
  index: string;
  kind: "Education" | "Experience" | "Exploration";
  title: string;
  organizationOrFocus: string;
  period?: string;
  summary: string;
}

export const journeyContent = {
  sectionIndex: "05 / Education & Experience",
  eyebrow: "Background",
  headlineLines: [
    "Academic roots,",
    "practical experience,",
    "continuous exploration.",
  ] as const,
  reflection:
    "Keeping formal Information Systems study, internship practice, and independent technical exploration clearly connected.",
  entries: [
    {
      index: "01",
      kind: "Education",
      title: "Information Systems",
      organizationOrFocus: "Universitas Bina Sarana Informatika (UBSI)",
      period: "2023–Present",
      summary:
        "Undergraduate study in Information Systems, building a structured foundation in software development, databases, and systems analysis.",
    },
    {
      index: "02",
      kind: "Experience",
      title: "Service & Quality Assurance Intern",
      organizationOrFocus: "Internship Role",
      period: "November 2026–Present",
      summary:
        "Contributing in a Service & Quality Assurance internship role—applying structured attention to quality, reliability, and practical problem-solving.",
    },
    {
      index: "03",
      kind: "Exploration",
      title: "Web & Mobile App Development",
      organizationOrFocus: "Personal Technical Exploration",
      summary:
        "Independent hands-on exploration across full-stack web architecture and mobile application development alongside academic coursework.",
    },
  ] satisfies readonly JourneyEntry[],
} as const;
