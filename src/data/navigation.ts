export type SurfaceTone = "dark" | "light";

// `surface` drives the hybrid dark/light rhythm of the page.
export const navItems = [
  { id: "home", label: "Home", surface: "dark" },
  { id: "about", label: "About", surface: "light" },
  { id: "expertise", label: "Expertise", surface: "dark" },
  { id: "work", label: "Work", surface: "light" },
  { id: "journey", label: "Journey", surface: "dark" },
  { id: "contact", label: "Contact", surface: "light" },
] as const;

export type SectionId = (typeof navItems)[number]["id"];
