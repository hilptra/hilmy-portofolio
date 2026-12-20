export interface TechItem {
  name: string;
  context: string;
}

export interface TechCategory {
  index: string;
  cue: string;
  title: string;
  summary: string;
  items: readonly TechItem[];
}

export const expertiseContent = {
  sectionIndex: "03 / Tech Stack",
  eyebrow: "Technologies & Tools",
  headlineLines: [
    "Tools chosen",
    "for clarity",
    "and reliability.",
  ] as const,
  introNote:
    "Technologies, services, and development tools used across my full-stack web projects and ongoing portfolio work.",
  categories: [
    {
      index: "01",
      cue: "Interface",
      title: "Languages & Frontend",
      summary:
        "Core languages, component frameworks, and styling tools for building responsive, accessible user interfaces.",
      items: [
        { name: "TypeScript", context: "Language" },
        { name: "PHP", context: "Language" },
        { name: "Next.js", context: "React Framework" },
        { name: "React", context: "UI Library" },
        { name: "Tailwind CSS", context: "Styling" },
        { name: "Alpine.js", context: "Lightweight JS" },
        { name: "Blade", context: "Templating" },
      ],
    },
    {
      index: "02",
      cue: "Server & Data",
      title: "Backend & Databases",
      summary:
        "Server-side frameworks and relational databases used to structure APIs, business logic, and application data.",
      items: [
        { name: "Laravel", context: "Backend Framework" },
        { name: "PostgreSQL", context: "Relational DB" },
        { name: "MySQL", context: "Relational DB" },
      ],
    },
    {
      index: "03",
      cue: "Graphics & Motion",
      title: "Interactive & 3D",
      summary:
        "Rendering and animation libraries used to build controlled, reduced-motion-aware interactive experiences.",
      items: [
        { name: "Three.js", context: "3D Engine" },
        { name: "React Three Fiber", context: "R3F Renderer" },
        { name: "GSAP", context: "Motion Engine" },
      ],
    },
    {
      index: "04",
      cue: "Workflow",
      title: "Services & Dev Tools",
      summary:
        "External services, deployment platforms, API testing, and version control tools supporting project delivery.",
      items: [
        { name: "Midtrans Sandbox", context: "Payment Sandbox" },
        { name: "Cloudinary", context: "Media Service" },
        { name: "Enzonic", context: "Service" },
        { name: "EthioDeploy", context: "Deployment" },
        { name: "Postman", context: "API Testing" },
        { name: "Git", context: "Version Control" },
        { name: "pnpm", context: "Package Manager" },
      ],
    },
  ] satisfies readonly TechCategory[],
} as const;
