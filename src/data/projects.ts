export interface SpecRow {
  label: string;
  value: string;
}

export interface ProjectEntry {
  index: string;
  category: string;
  title: string;
  subtitle: string;
  summary: string;
  capabilities: readonly string[];
  specs: readonly SpecRow[];
  assetNote: string;
}

export const selectedWorksContent = {
  sectionIndex: "04 / Selected Works",
  eyebrow: "Featured Project",
  headlineLines: ["Selected Works.", "Ideas made tangible."] as const,
  introNote:
    "Focused full-stack product work—combining interface design, backend logic, and payment flow.",
  projects: [
    {
      index: "01",
      category: "Full-Stack Web Platform",
      title: "Gamevo Store",
      subtitle: "TopUp Game",
      summary:
        "A full-stack game top-up platform covering game catalog browsing, order placement, Midtrans Sandbox payment integration, and top-up order processing.",
      capabilities: [
        "Game Catalog",
        "Order Creation",
        "Midtrans Sandbox Payment",
        "Top-Up Processing",
      ],
      specs: [
        {
          label: "Frontend",
          value: "Next.js, React, TypeScript, Tailwind CSS",
        },
        {
          label: "Backend",
          value: "Laravel, PostgreSQL",
        },
        {
          label: "Payment",
          value: "Midtrans Sandbox",
        },
        {
          label: "Core Flow",
          value: "Catalog, Order, Payment, Top-Up",
        },
      ],
      assetNote: "Product screenshots and verified links pending curation.",
    },
  ] satisfies readonly ProjectEntry[],
} as const;
