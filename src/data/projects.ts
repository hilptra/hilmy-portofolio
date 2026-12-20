export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectEntry {
  index: string;
  title: string;
  subtitle: string;
  scope: string;
  statusNote?: string;
  summary: string;
  highlights: readonly string[];
  stack: readonly string[];
  links: readonly ProjectLink[];
}

export const selectedWorksContent = {
  sectionIndex: "04 / Projects",
  eyebrow: "Selected Works",
  headlineLines: ["Selected Works.", "Built end-to-end."] as const,
  introNote:
    "Full-stack web applications and interactive builds—covering catalogs, relational data, APIs, and frontend craft.",
  projects: [
    {
      index: "01",
      title: "Gamevo Store",
      subtitle: "Full-Stack Game Top-Up Platform",
      scope: "Individual Project",
      statusNote: "Midtrans Sandbox environment · Repository pending",
      summary:
        "A full-stack game top-up platform demonstrating game catalog browsing, order and payment workflow, transaction handling, and top-up fulfillment/recovery using Midtrans Sandbox.",
      highlights: [
        "Game catalog & product browsing",
        "Order & Midtrans Sandbox payment workflow",
        "Transaction state handling",
        "Top-up fulfillment & recovery flow",
      ],
      stack: [
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Laravel",
        "PostgreSQL",
        "Midtrans Sandbox",
      ],
      links: [],
    },
    {
      index: "02",
      title: "City Library",
      subtitle: "Web-Based Library Management Application",
      scope: "Individual Project",
      summary:
        "A web-based digital library application focused on structured book discovery and catalog browsing, built with server-rendered Laravel Blade views and Alpine.js.",
      highlights: [
        "Digital library & book discovery experience",
        "Server-rendered Blade architecture",
      ],
      stack: ["Laravel", "PHP", "MySQL", "Alpine.js", "Blade"],
      links: [{ label: "Live Site", href: "https://hilmy.alwaysdata.net/" }],
    },
    {
      index: "03",
      title: "Pakelagi",
      subtitle: "Preloved Marketplace Platform",
      scope: "Individual Project",
      summary:
        "A preloved marketplace platform centered on product catalog browsing and shopping discovery, pairing a Next.js frontend with a Laravel and MySQL backend.",
      highlights: [
        "Preloved product catalog & discovery",
        "Media handling via Cloudinary & API testing with Postman",
      ],
      stack: [
        "Laravel",
        "Next.js",
        "MySQL",
        "Cloudinary",
        "Enzonic",
        "EthioDeploy",
        "Postman",
      ],
      links: [{ label: "Live Site", href: "https://pakelagi.vercel.app/" }],
    },
    {
      index: "04",
      title: "Personal Portfolio",
      subtitle: "Interactive Full-Stack Developer Portfolio",
      scope: "Ongoing Development",
      statusNote: "Active iterative build",
      summary:
        "An ongoing experimental editorial portfolio combining Next.js App Router, a procedural Three.js / React Three Fiber sculpture, and a scoped GSAP motion architecture.",
      highlights: [
        "Hybrid dark/light editorial design system",
        "Lazy-loaded 3D sculpture & GSAP entrance foundation",
      ],
      stack: [
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Three.js",
        "React Three Fiber",
        "GSAP",
        "Git",
        "pnpm",
      ],
      links: [
        {
          label: "GitHub Repository",
          href: "https://github.com/hilptra/hilmy-portofolio",
        },
      ],
    },
  ] satisfies readonly ProjectEntry[],
} as const;
