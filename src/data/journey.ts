export interface JourneyChapter {
  index: string;
  category: string;
  title: string;
  narrative: string;
  context: string;
}

export const journeyContent = {
  sectionIndex: "05 / Journey",
  eyebrow: "Path & Practice",
  headlineLines: [
    "A continuous",
    "process of learning,",
    "building, and",
    "becoming.",
  ] as const,
  reflection:
    "Shaped through formal information systems study, independent web and mobile exploration, internship practice, and full-stack product building.",
  chapters: [
    {
      index: "01",
      category: "Education",
      title: "Information Systems Foundation",
      narrative:
        "Studying Information Systems at Universitas Bina Sarana Informatika—developing a structured perspective on how software, data, and user needs connect.",
      context: "Universitas Bina Sarana Informatika",
    },
    {
      index: "02",
      category: "Exploration",
      title: "Web & Mobile Development",
      narrative:
        "Exploring web and mobile application development independently, focusing on how thoughtful UI/UX and clean architecture work together.",
      context: "Web & Mobile App Exploration",
    },
    {
      index: "03",
      category: "Experience",
      title: "Service & Quality Assurance Internship",
      narrative:
        "Applying analytical thinking, attention to detail, and structured problem-solving in a real-world Service & Quality Assurance internship environment.",
      context: "Service & Quality Assurance",
    },
    {
      index: "04",
      category: "Building",
      title: "Creative Technology & Product Work",
      narrative:
        "Translating ideas into working software—including the full-stack Gamevo Store platform and this experimental editorial portfolio.",
      context: "Gamevo Store · Personal Portfolio",
    },
  ] satisfies readonly JourneyChapter[],
} as const;
