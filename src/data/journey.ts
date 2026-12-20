export type JourneyType = "Education" | "Experience" | "Exploration";

export interface JourneyEntry {
  id: string;
  index: string;
  type: JourneyType;
  title: string;
  organization: string;
  period?: string;
  status: string;
  featured?: boolean;
  description: string;
  details: readonly string[];
}

export const journeyContent = {
  sectionIndex: "05 / Education & Experience",
  eyebrow: "Journey Timeline",
  headlineLines: [
    "Academic roots,",
    "practical experience,",
    "continuous exploration.",
  ] as const,
  reflection:
    "Select an entry on the timeline to inspect verified academic, internship, and independent exploration context.",
  entries: [
    {
      id: "ubsi-information-systems",
      index: "01",
      type: "Education",
      title: "Information Systems",
      organization: "Universitas Bina Sarana Informatika (UBSI)",
      period: "2023–Present",
      status: "Ongoing",
      featured: true,
      description:
        "Undergraduate study in Information Systems, building a structured foundation in software development, relational databases, and systems analysis.",
      details: [
        "Program: Information Systems",
        "Institution: Universitas Bina Sarana Informatika (UBSI)",
        "Period: 2023–Present",
      ],
    },
    {
      id: "sqa-internship",
      index: "02",
      type: "Experience",
      title: "Service & Quality Assurance Intern",
      organization: "Internship Role",
      period: "November 2026–Present",
      status: "Ongoing",
      featured: true,
      description:
        "Contributing in an ongoing Service & Quality Assurance internship role—applying structured attention to quality and practical problem-solving.",
      details: [
        "Role: Service & Quality Assurance Intern",
        "Period: November 2026–Present",
        "Specific internal responsibilities and employer details are kept private",
      ],
    },
    {
      id: "independent-exploration",
      index: "03",
      type: "Exploration",
      title: "Web & Mobile App Development",
      organization: "Independent Learning & Exploration",
      status: "Active Exploration",
      description:
        "Self-directed technical exploration across full-stack web development and mobile application development alongside university coursework.",
      details: [
        "Web Development: full-stack applications, UI architecture, and interactive 3D/motion",
        "Mobile App Development: independent exploration alongside academic study",
        "Self-directed learning separate from formal employment",
      ],
    },
  ] satisfies readonly JourneyEntry[],
} as const;
