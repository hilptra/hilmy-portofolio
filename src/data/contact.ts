export interface ContactChannel {
  label: string;
  value: string;
  href: string;
  external?: boolean;
}

export const contactContent = {
  sectionIndex: "06 / Contact",
  eyebrow: "Dialogue",
  headlineLines: ["Have an idea", "worth making", "real?"] as const,
  supportingCopy:
    "Good things begin with a conversation. I'm interested in thoughtful ideas, creative experiments, and meaningful digital experiences.",
  // Only populate with verified email (mailto:) or approved HTTPS profile URLs.
  channels: [] as readonly ContactChannel[],
  pendingNote: "Direct email and verified social links will be added here.",
} as const;
