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
    "I'm Hilmy Putra, an Information Systems student at Universitas Bina Sarana Informatika (2023–Present) focused on Full-Stack Development. I build web applications end-to-end—connecting clean, responsive interfaces with structured backend logic and relational databases.",
    "Alongside my studies, I actively explore Web Development and Mobile App Development to understand how design clarity, API design, and software architecture come together in everyday products.",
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
        "Writing clear, predictable code with strict types and sensible boundaries so projects stay easy to evolve.",
    },
    {
      index: "02",
      title: "Structured Architecture",
      summary:
        "Separating data, backend logic, and presentation cleanly across full-stack web applications.",
    },
    {
      index: "03",
      title: "Practical Problem-Solving",
      summary:
        "Choosing straightforward tools and workflows that solve real product requirements without unnecessary complexity.",
    },
  ] satisfies readonly EngineeringPrinciple[],
} as const;
