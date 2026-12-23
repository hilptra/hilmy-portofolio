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
  sectionIndex: "05 / Experience",
  eyebrow: "Quest History",
  headlineLines: [
    "Practical experience,",
    "structured execution,",
    "continuous growth.",
  ] as const,
  reflection:
    "Select an entry on the timeline to inspect verified professional experience details.",
  entries: [
    {
      id: "sqa-internship",
      index: "01",
      type: "Experience",
      title: "Service & Quality Assurance Intern",
      organization: "PT Kimia Farma Tbk",
      period: "November 2026 – Present",
      status: "ACTIVE QUEST",
      featured: true,
      description:
        "Service quality monitoring, SOP compliance checks, and operational reporting in an ongoing internship role.",
      details: [
        "Service quality monitoring and evaluation",
        "SOP compliance checks",
        "Recording and documenting findings",
        "Operational reporting and data recapitulation",
        "Live audit activities",
      ],
    },
    {
      id: "maritim-muda-nusantara",
      index: "02",
      type: "Experience",
      title: "Website & Mobile Developer Intern",
      organization: "Maritim Muda Nusantara",
      period: "July 2026–September 2026",
      status: "COMPLETED",
      description:
        "Contributed to website development and maintenance across BECdex and MaritimMuda.id, plus Flutter exploration and Git collaboration.",
      details: [
        "Contributed to website development and maintenance",
        "Implemented UI, content, and visual updates",
        "Developed edit chat and comment functionality for BECdex",
        "Worked with Next.js and Laravel for BECdex",
        "Worked with CodeIgniter for MaritimMuda.id",
        "Explored existing Flutter projects and collaborated with the development team using Git",
      ],
    },
    {
      id: "dimsum-king",
      index: "03",
      type: "Experience",
      title: "Operational & Sales",
      organization: "Dimsum King",
      period: "July 2025–January 2026",
      status: "COMPLETED",
      description:
        "Interacted directly with 20+ customers while supporting team coordination, operations, and product quality standards.",
      details: [
        "Interacted directly with 20+ customers",
        "Supported team coordination and operational activities",
        "Maintained product quality and cleanliness standards",
      ],
    },
  ] satisfies readonly JourneyEntry[],
} as const;
