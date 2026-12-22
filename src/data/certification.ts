import type { MilestoneEntry } from "./activity";

export const certificationContent = {
  eyebrow: "Certifications & Learning Milestones",
  title: "Certification",
  entries: [
    {
      id: "ibm-build-an-ai-agent",
      index: "01",
      title: "Build an AI Agent",
      organization: "IBM",
      period: "December 2026",
      category: "Professional Certification",
      credentialId: "83ccbcc1-c1d6-429a-9701-18136838e837",
      summary:
        "Verified IBM credential for building AI agent workflows.",
      details: [
        "Issuer: IBM",
        "Issued: December 2026",
        "Credential ID: 83ccbcc1-c1d6-429a-9701-18136838e837",
      ],
      linkUrl:
        "https://www.credly.com/badges/83ccbcc1-c1d6-429a-9701-18136838e837/linked_in_profile",
      linkLabel: "View Credential",
    },
    {
      id: "dicoding-microsoft-fabric",
      index: "02",
      title: "Belajar Penerapan Data Science dengan Microsoft Fabric",
      organization: "Dicoding Indonesia",
      period: "September 2025",
      expiresAt: "September 2028",
      category: "Professional Certification",
      credentialId: "L4PQ9KYD7PO1",
      skills: ["Data Science"],
      summary:
        "Dicoding Indonesia certification covering applied Data Science workflows with Microsoft Fabric.",
      details: [
        "Issuer: Dicoding Indonesia",
        "Issued: September 2025 · Expires: September 2028",
        "Credential ID: L4PQ9KYD7PO1",
      ],
      linkUrl: "https://www.dicoding.com/certificates/L4PQ9KYD7PO1",
      linkLabel: "View Credential",
    },
    {
      id: "dicoding-belajar-dasar-ai",
      index: "03",
      title: "Belajar Dasar AI",
      organization: "Dicoding Indonesia",
      period: "September 2025",
      expiresAt: "September 2028",
      category: "Professional Certification",
      credentialId: "MRZM6L06KPYQ",
      skills: ["Pengembangan Aplikasi", "Artificial Intelligence (AI)"],
      summary:
        "Covers fundamentals of Artificial Intelligence, machine learning concepts, data processing, and AI applications.",
      details: [
        "Fundamentals of Artificial Intelligence",
        "Machine learning concepts",
        "Data processing",
        "AI applications in everyday life and industry",
      ],
      linkUrl: "https://www.dicoding.com/certificates/MRZM6L06KPYQ",
      linkLabel: "View Credential",
    },
    {
      id: "frontend-web-fundamentals",
      index: "04",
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
