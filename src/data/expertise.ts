export interface ExpertiseGroup {
  index: string;
  cue: string;
  title: string;
  approach: string;
  focuses: readonly string[];
}

export const expertiseContent = {
  sectionIndex: "03 / Expertise",
  eyebrow: "Disciplines & Approach",
  headlineLines: ["How I think.", "How I design.", "How I build."] as const,
  introNote:
    "Three connected lenses that guide how ideas move from early exploration to working software.",
  groups: [
    {
      index: "01",
      cue: "Explore",
      title: "Creative Thinking",
      approach:
        "Framing problems with curiosity, structured research, and rapid experimentation before locking into a single solution.",
      focuses: [
        "Problem Solving",
        "Research & Exploration",
        "Ideation",
        "Experimentation",
        "Analytical Thinking",
      ],
    },
    {
      index: "02",
      cue: "Shape",
      title: "Thoughtful Design",
      approach:
        "Organizing typography, hierarchy, visual systems, and interaction so every screen feels clear and deliberate across viewports.",
      focuses: [
        "UI/UX Design",
        "Visual Systems",
        "Interaction Design",
        "User-Centered Thinking",
        "Responsive Design",
      ],
    },
    {
      index: "03",
      cue: "Engineer",
      title: "Solid Engineering",
      approach:
        "Turning design direction into clean, accessible, and performant software—covering interface architecture through backend and API integration.",
      focuses: [
        "Frontend Development",
        "Backend Development",
        "Software Architecture",
        "API Integration",
        "Engineering Best Practices",
      ],
    },
  ] satisfies readonly ExpertiseGroup[],
} as const;
