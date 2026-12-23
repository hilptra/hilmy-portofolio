export interface ProjectEntry {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  role: string;
  status: string;
  featured?: boolean;
  technologies: readonly string[];
  objective: string;
  features: readonly string[];
  contribution: string;
  projectFocus: string;
  previewImage?: string;
  liveUrl?: string;
  repositoryUrl?: string;
}

export const selectedWorksContent = {
  sectionIndex: "04 / Projects",
  eyebrow: "Selected Works",
  headlineLines: ["Selected Works.", "Built end-to-end."] as const,
  projects: [
    {
      slug: "gamevo-store",
      index: "01",
      title: "Gamevo Store",
      subtitle: "Full-Stack Game Top-Up Platform",
      category: "Full-Stack Web Platform",
      role: "Individual Project — Full-Stack Development",
      status: "Sandbox Environment · Repository Pending",
      featured: true,
      technologies: [
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Laravel",
        "PostgreSQL",
        "Midtrans Sandbox",
      ],
      objective:
        "Build an end-to-end game top-up platform covering game catalog browsing, authentication, order management, and Midtrans Snap Sandbox payment workflows.",
      features: [
        "Game catalog & top-up products",
        "Authentication & order management",
        "Midtrans Snap Sandbox payment flow",
        "Payment webhook & status reconciliation",
        "Top-up fulfillment & recovery workflows",
      ],
      contribution:
        "Designed and implemented both the Next.js/TypeScript frontend and the Laravel/PostgreSQL backend, including Midtrans Snap Sandbox integration and transaction reconciliation.",
      projectFocus:
        "Transactional workflow reliability, webhook status reconciliation, and Sandbox-only payment testing.",
      previewImage: "/images/web-preview/gamevo.png",
      liveUrl: "https://gamevo-store.vercel.app/",
    },
    {
      slug: "city-library",
      index: "02",
      title: "City Library",
      subtitle: "Web-Based Library Management Application",
      category: "Web Application",
      role: "Individual Project — Full-Stack Web Development",
      status: "Live Deployment",
      technologies: ["Laravel", "PHP", "MySQL", "Alpine.js", "Blade"],
      objective:
        "Provide a structured digital library experience for browsing book catalogs, exploring categories and recommendations, and supporting membership registration.",
      features: [
        "Digital library & book catalog",
        "Categories & recommendations",
        "Membership registration",
        "Frequently asked questions (FAQ)",
      ],
      contribution:
        "Built the full-stack Laravel application with MySQL persistence, server-rendered Blade templates, and lightweight Alpine.js interactions.",
      projectFocus:
        "Organized catalog discovery and server-rendered web clarity.",
      previewImage: "/images/web-preview/city-library.png",
      liveUrl: "https://hilmy.alwaysdata.net/?source=hilmy-portfolio",
    },
    {
      slug: "pakelagi",
      index: "03",
      title: "Pakelagi",
      subtitle: "Preloved Marketplace Platform",
      category: "Full-Stack Marketplace",
      role: "Individual Project — Full-Stack Development",
      status: "Live Deployment",
      technologies: [
        "Laravel",
        "Next.js",
        "MySQL",
        "Cloudinary",
        "Enzonic",
        "EthioDeploy",
        "Postman",
      ],
      objective:
        "Create a preloved fashion marketplace centered on clean product catalog presentation and straightforward shopping discovery.",
      features: [
        "Preloved fashion product catalog",
        "Product discovery & presentation",
        "Media delivery via Cloudinary",
      ],
      contribution:
        "Developed the Next.js storefront and Laravel/MySQL backend, integrating Cloudinary media handling and verifying API endpoints with Postman.",
      projectFocus:
        "Visual product presentation and decoupled frontend-backend delivery.",
      previewImage: "/images/web-preview/pakelagi.png",
      liveUrl: "https://pakelagi.vercel.app/",
    },
    {
      slug: "personal-portfolio",
      index: "04",
      title: "Personal Portfolio",
      subtitle: "Interactive Full-Stack Developer Portfolio",
      category: "Interactive Pixel RPG Portfolio",
      role: "Individual Project — Design & Engineering",
      status: "Ongoing Development",
      technologies: [
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "GSAP",
        "Git",
        "pnpm",
      ],
      objective:
        "Present Full-Stack Developer work through an interactive Pixel RPG portfolio with voxel archipelago navigation, reduced-motion-aware choreography, and accessible responsive layouts.",
      features: [
        "Pixel RPG interface & world exploration HUD",
        "Midnight Fantasy & Pastel Candy Fantasy dual-theme system",
        "Interactive Voxel Archipelago & World Map navigation",
        "Interactive pixel characters & scoped GSAP scroll animations",
        "Accessible navigation & responsive mobile-first layout",
      ],
      contribution:
        "Ongoing architecture, visual direction, Pixel RPG interface and world map, interactive pixel character animations, dual-theme system, and reduced-motion-aware GSAP motion setup.",
      projectFocus:
        "Accessible interaction design, progressive rendering performance, and clean server/client boundaries.",
      repositoryUrl: "https://github.com/hilptra/hilmy-portofolio",
    },
  ] satisfies readonly ProjectEntry[],
} as const;