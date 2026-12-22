export type TechCategoryId =
  | "languages"
  | "frontend"
  | "backend"
  | "database"
  | "ecosystem";

export interface TechnologyEntry {
  id: string;
  name: string;
  context: string;
  description: string;
  relatedProjects: readonly string[];
}

export interface TechCategory {
  id: TechCategoryId;
  label: string;
  description: string;
  technologies: readonly TechnologyEntry[];
}

export const expertiseContent = {
  sectionIndex: "03 / Tech Stack",
  eyebrow: "Technology Explorer",
  headlineLines: [
    "Tools chosen",
    "for clarity",
    "and reliability.",
  ] as const,
  introNote:
    "Explore the languages, frameworks, databases, and ecosystem tools used across my verified projects.",
  allCategoryDescription:
    "All verified technologies, services, and tools used across Gamevo Store, City Library, Pakelagi, and this portfolio.",
  categories: [
    {
      id: "languages",
      label: "Languages",
      description:
        "Core programming languages powering type-safe frontend interfaces and server-side application logic.",
      technologies: [
        {
          id: "typescript",
          name: "TypeScript",
          context: "Language",
          description:
            "Primary language for building type-safe React components, structured data models, and maintainable frontend architectures.",
          relatedProjects: ["Gamevo Store", "Personal Portfolio"],
        },
        {
          id: "php",
          name: "PHP",
          context: "Language",
          description:
            "Server-side language used alongside Laravel to handle routing, data queries, and Blade-rendered web applications.",
          relatedProjects: ["City Library"],
        },
      ],
    },
    {
      id: "frontend",
      label: "Frontend",
      description:
        "UI frameworks, templating engines, and styling tools for responsive and accessible interfaces.",
      technologies: [
        {
          id: "nextjs",
          name: "Next.js",
          context: "React Framework",
          description:
            "Full-featured React framework used for App Router architecture, server/client boundaries, and optimized static/dynamic delivery.",
          relatedProjects: [
            "Gamevo Store",
            "Pakelagi",
            "Personal Portfolio",
          ],
        },
        {
          id: "react",
          name: "React",
          context: "UI Library",
          description:
            "Component library used to compose interactive UI views, project explorers, and declarative 3D scenes.",
          relatedProjects: ["Gamevo Store", "Personal Portfolio"],
        },
        {
          id: "tailwind-css",
          name: "Tailwind CSS",
          context: "Styling",
          description:
            "Utility-first CSS framework paired with custom design tokens for consistent spacing, Pixel RPG surfaces, and responsive layouts.",
          relatedProjects: ["Gamevo Store", "Personal Portfolio"],
        },
        {
          id: "alpinejs",
          name: "Alpine.js",
          context: "Lightweight JS",
          description:
            "Minimal JavaScript layer used to add direct client-side interactivity inside server-rendered Blade templates.",
          relatedProjects: ["City Library"],
        },
        {
          id: "blade",
          name: "Blade",
          context: "Templating",
          description:
            "Laravel's server-side templating engine used for structured HTML layouts and catalog views.",
          relatedProjects: ["City Library"],
        },
      ],
    },
    {
      id: "backend",
      label: "Backend",
      description:
        "Server-side framework used to organize APIs, business workflows, and database integration.",
      technologies: [
        {
          id: "laravel",
          name: "Laravel",
          context: "Backend Framework",
          description:
            "Primary backend framework used for RESTful APIs, order and webhook workflows, and server-rendered web applications.",
          relatedProjects: ["Gamevo Store", "City Library", "Pakelagi"],
        },
      ],
    },
    {
      id: "database",
      label: "Database",
      description:
        "Relational databases used for structured data modeling and transactional persistence.",
      technologies: [
        {
          id: "postgresql",
          name: "PostgreSQL",
          context: "Relational DB",
          description:
            "Relational database used to store catalog data, orders, and payment transaction state in Gamevo Store.",
          relatedProjects: ["Gamevo Store"],
        },
        {
          id: "mysql",
          name: "MySQL",
          context: "Relational DB",
          description:
            "Relational database used to persist catalog records and application data across web projects.",
          relatedProjects: ["City Library", "Pakelagi"],
        },
      ],
    },
    {
      id: "ecosystem",
      label: "Tools & Ecosystem",
      description:
        "Graphics libraries, motion engines, external services, and workflow tools supporting project delivery.",
      technologies: [
        {
          id: "threejs",
          name: "Three.js",
          context: "3D Engine",
          description:
            "WebGL engine used to render interactive 3D scenes, lighting, and portal visuals with reduced-motion fallbacks.",
          relatedProjects: ["Personal Portfolio"],
        },
        {
          id: "react-three-fiber",
          name: "React Three Fiber",
          context: "R3F Renderer",
          description:
            "Declarative React renderer for Three.js managing lazy-loaded Canvas rendering, device capability profiles, and frame loops.",
          relatedProjects: ["Personal Portfolio"],
        },
        {
          id: "gsap",
          name: "GSAP",
          context: "Motion Engine",
          description:
            "Animation engine with ScrollTrigger and matchMedia used for scoped, reduced-motion-aware entrances and scroll choreography.",
          relatedProjects: ["Personal Portfolio"],
        },
        {
          id: "midtrans-sandbox",
          name: "Midtrans Sandbox",
          context: "Payment Sandbox",
          description:
            "Sandbox-only payment gateway integration used to test Snap payment flows and webhook status reconciliation in Gamevo Store.",
          relatedProjects: ["Gamevo Store"],
        },
        {
          id: "cloudinary",
          name: "Cloudinary",
          context: "Media Service",
          description:
            "Cloud media service integrated to manage and serve product imagery in Pakelagi.",
          relatedProjects: ["Pakelagi"],
        },
        {
          id: "enzonic",
          name: "Enzonic",
          context: "Service",
          description:
            "External service integrated as part of the Pakelagi project workflow.",
          relatedProjects: ["Pakelagi"],
        },
        {
          id: "ethiodeploy",
          name: "EthioDeploy",
          context: "Platform",
          description:
            "Platform used within the Pakelagi project setup and delivery.",
          relatedProjects: ["Pakelagi"],
        },
        {
          id: "postman",
          name: "Postman",
          context: "API Testing",
          description:
            "API client used to inspect, test, and verify backend endpoints during development.",
          relatedProjects: ["Pakelagi"],
        },
        {
          id: "git",
          name: "Git",
          context: "Version Control",
          description:
            "Version control system used for branch-based development and incremental release history.",
          relatedProjects: ["Personal Portfolio"],
        },
        {
          id: "pnpm",
          name: "pnpm",
          context: "Package Manager",
          description:
            "Fast, strict package manager used to manage workspace dependencies and lockfile integrity.",
          relatedProjects: ["Personal Portfolio"],
        },
      ],
    },
  ] satisfies readonly TechCategory[],
} as const;
