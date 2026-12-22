export interface EngineeringPrinciple {
  index: string;
  title: string;
  summary: string;
}

export const aboutContent = {
  sectionIndex: "02 / About",
  eyebrow: "Full-Stack Developer",
  headlineLines: [
    "Structured systems,",
    "practical code,",
    "human craft.",
  ] as const,
  paragraphs: [
    "I am an active Information Systems student at Universitas Bina Sarana Informatika, currently based in East Jakarta. I am a fast learner who can easily adapt to new environments and challenges. With my academic background and technical experience, I am able to work effectively in a team, contribute to projects, and continuously develop my skills.",
  ] as const,
  sidebar: {
    roleLabel: "Role",
    roleValue: "Full-Stack Developer",
    educationLabel: "Education",
    educationValue: "Information Systems · UBSI (2023–Present)",
    explorationLabel: "Exploration",
    explorationValue: "Web & Mobile App Development",
  },
  principles: [
    {
      index: "01",
      title: "Maintainability",
      summary:
        "Clear, strictly typed code that stays easy to evolve.",
    },
    {
      index: "02",
      title: "Structured Architecture",
      summary:
        "Clean separation across data, backend logic, and UI.",
    },
    {
      index: "03",
      title: "Practical Problem-Solving",
      summary:
        "Straightforward workflows built for real product needs.",
    },
  ] satisfies readonly EngineeringPrinciple[],
} as const;
