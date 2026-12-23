export type TechCategoryId =
  | "languages"
  | "frontend"
  | "backend"
  | "database"
  | "ecosystem"
  | "local-env"
  | "dev-apps"
  | "ai-tools"
  | "design";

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
    "Explore the languages, frameworks, databases, and workflow tools across my portfolio and development environment.",
  allCategoryDescription:
    "All 33 technologies, environments, and workflow tools organized across 9 categories.",
  categories: [
    {
      id: "languages",
      label: "Programming Languages",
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
            "Server-side language used alongside Laravel and CodeIgniter to handle routing, data queries, and server-rendered web applications.",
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
            "Component library used to compose interactive UI views, project explorers, and declarative interfaces.",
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
        "Server-side frameworks used to organize APIs, business workflows, and database integration.",
      technologies: [
        {
          id: "laravel",
          name: "Laravel",
          context: "Backend Framework",
          description:
            "Primary backend framework used for RESTful APIs, order and webhook workflows, and server-rendered web applications.",
          relatedProjects: ["Gamevo Store", "City Library", "Pakelagi"],
        },
        {
          id: "codeigniter",
          name: "CodeIgniter",
          context: "Backend Framework",
          description:
            "Lightweight PHP MVC framework used for maintaining and updating server-side web applications.",
          relatedProjects: [],
        },
      ],
    },
    {
      id: "database",
      label: "Database & Management",
      description:
        "Relational databases and database administration clients used for data modeling and inspection.",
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
        {
          id: "phpmyadmin",
          name: "phpMyAdmin",
          context: "DB Management",
          description:
            "Web-based administration tool used to inspect tables, run SQL queries, and manage local MySQL databases.",
          relatedProjects: [],
        },
        {
          id: "heidisql",
          name: "HeidiSQL",
          context: "DB Client",
          description:
            "Desktop database client used to browse schemas, inspect records, and test SQL queries during development.",
          relatedProjects: [],
        },
      ],
    },
    {
      id: "ecosystem",
      label: "Creative & Development Ecosystem",
      description:
        "Graphics libraries, motion engines, external services, and package/API tooling supporting project delivery.",
      technologies: [
        {
          id: "threejs",
          name: "Three.js",
          context: "3D Engine",
          description:
            "JavaScript 3D graphics library for WebGL scenes, lighting, and camera rendering.",
          relatedProjects: [],
        },
        {
          id: "react-three-fiber",
          name: "React Three Fiber",
          context: "R3F Renderer",
          description:
            "Declarative React renderer for Three.js scene graphs, lights, and frame loops.",
          relatedProjects: [],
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
        {
          id: "composer",
          name: "Composer",
          context: "PHP Dependency Manager",
          description:
            "Dependency manager for PHP used to install and maintain Laravel and CodeIgniter packages.",
          relatedProjects: [],
        },
      ],
    },
    {
      id: "local-env",
      label: "Local Development Environment",
      description:
        "Local server stacks used to run PHP, databases, and web applications during development.",
      technologies: [
        {
          id: "laragon",
          name: "Laragon",
          context: "Local Server Stack",
          description:
            "Isolated local development environment for running PHP, Laravel, Apache/Nginx, and MySQL services on Windows.",
          relatedProjects: [],
        },
        {
          id: "xampp",
          name: "XAMPP",
          context: "Local Server Stack",
          description:
            "Cross-platform Apache, MariaDB/MySQL, and PHP bundle used for running local web projects.",
          relatedProjects: [],
        },
      ],
    },
    {
      id: "dev-apps",
      label: "Development Applications",
      description:
        "Code editors and agentic development environments used for day-to-day engineering.",
      technologies: [
        {
          id: "visual-studio-code",
          name: "Visual Studio Code",
          context: "Code Editor",
          description:
            "Primary code editor used for TypeScript, PHP, Tailwind CSS, and full-stack project workflows.",
          relatedProjects: [],
        },
        {
          id: "antigravity",
          name: "Antigravity",
          context: "Agentic IDE",
          description:
            "Agentic development workspace used for structured auditing, iterative implementation, and verification workflows.",
          relatedProjects: [],
        },
      ],
    },
    {
      id: "ai-tools",
      label: "AI Tools & Platforms",
      description:
        "AI assistants and language model platforms used for research, problem-solving, and application integration.",
      technologies: [
        {
          id: "chatgpt",
          name: "ChatGPT",
          context: "AI Assistant",
          description:
            "Conversational AI platform used for technical exploration, rubber-ducking, and drafting documentation.",
          relatedProjects: [],
        },
        {
          id: "claude",
          name: "Claude",
          context: "AI Assistant",
          description:
            "AI assistant used for reasoning through code architecture, refactoring reviews, and technical writing.",
          relatedProjects: [],
        },
        {
          id: "google-gemini",
          name: "Google Gemini",
          context: "AI Platform & API",
          description:
            "Multimodal AI platform and API powering the streaming Pixel Guide assistant in this portfolio.",
          relatedProjects: ["Personal Portfolio"],
        },
      ],
    },
    {
      id: "design",
      label: "Design & Prototyping",
      description:
        "UI/UX design and visual prototyping tools used to plan interfaces before implementation.",
      technologies: [
        {
          id: "google-stitch",
          name: "Google Stitch",
          context: "UI Design Reference",
          description:
            "AI-assisted UI design tool used as the visual reference for the Pixel RPG portfolio direction.",
          relatedProjects: ["Personal Portfolio"],
        },
        {
          id: "figma",
          name: "Figma",
          context: "UI/UX Prototyping",
          description:
            "Collaborative interface design tool used for wireframing, layout exploration, and component specs.",
          relatedProjects: [],
        },
      ],
    },
  ] satisfies readonly TechCategory[],
} as const;
