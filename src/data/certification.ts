import type { MilestoneEntry } from "./activity";

export const certificationContent = {
  eyebrow: "Certifications & Learning Milestones",
  title: "Certification",
  entries: [
    {
      id: "dicoding-belajar-dasar-ai",
      index: "01",
      title: "Belajar Dasar AI",
      organization: "Dicoding Indonesia",
      period: "2025",
      category: "Certification",
      summary:
        "Covers fundamentals of Artificial Intelligence, machine learning concepts, data processing, and AI applications.",
      details: [
        "Fundamentals of Artificial Intelligence",
        "Machine learning concepts",
        "Data processing",
        "AI applications in everyday life and industry",
      ],
    },
    {
      id: "frontend-web-fundamentals",
      index: "02",
      title: "Front-End Web Development Fundamentals",
      organization: "Learning Milestone (Issuer Not Specified)",
      period: "2023",
      category: "Learning Milestone",
      summary:
        "Learning record covering HTML, CSS, JavaScript, and building responsive, interactive web interfaces.",
      note: "Exact certificate title and provider for this 2023 record are not clearly stated in the CV; listed as a learning milestone without unverified credential claims.",
      details: [
        "HTML structure and semantics",
        "CSS styling and responsive layout",
        "JavaScript for interactive web interfaces",
      ],
    },
  ] satisfies readonly MilestoneEntry[],
} as const;
