export interface ContactChannel {
  label: string;
  value: string;
  href: string;
  external: boolean;
}

export const contactContent = {
  sectionIndex: "06 / Contact",
  eyebrow: "Get in Touch",
  headlineLines: ["Let's build", "something", "meaningful."] as const,
  supportingCopy:
    "Reach out by email or connect through GitHub and LinkedIn to discuss full-stack web projects, engineering ideas, or creative experiments.",
  primaryEmail: {
    label: "Email",
    value: "hilmyp70@gmail.com",
    href: "mailto:hilmyp70@gmail.com",
    external: false,
  } satisfies ContactChannel,
  channels: [
    {
      label: "GitHub",
      value: "github.com/hilptra",
      href: "https://github.com/hilptra",
      external: true,
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/hilmy-putra",
      href: "https://www.linkedin.com/in/hilmy-putra/",
      external: true,
    },
    {
      label: "Instagram",
      value: "@hilmyyptra",
      href: "https://www.instagram.com/hilmyyptra/",
      external: true,
    },
  ] satisfies readonly ContactChannel[],
} as const;
