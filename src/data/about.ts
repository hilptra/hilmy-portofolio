export interface PracticePillar {
  index: string;
  title: string;
  summary: string;
}

export const aboutContent = {
  sectionIndex: "02 / About",
  eyebrow: "Creative Technologist",
  headlineLines: [
    "Creative Thinking,",
    "Thoughtful Design,",
    "Solid Engineering.",
  ] as const,
  introduction:
    "I'm Hilmy Putra, a creative technologist working at the intersection of design and software engineering—shaping ideas into clear, expressive, and reliable digital experiences.",
  positioningLabel: "Positioning",
  positioningFormula:
    "Creative Thinking × Thoughtful Design × Solid Engineering",
  pillars: [
    {
      index: "01",
      title: "Creative Thinking",
      summary:
        "Approaching digital products with curiosity, visual intent, and room for purposeful experimentation.",
    },
    {
      index: "02",
      title: "Thoughtful Design",
      summary:
        "Structuring typography, hierarchy, spacing, and interaction so every interface feels deliberate.",
    },
    {
      index: "03",
      title: "Solid Engineering",
      summary:
        "Building maintainable, accessible, and fast web software without sacrificing craft.",
    },
  ] satisfies readonly PracticePillar[],
} as const;
