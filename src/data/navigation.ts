export type SurfaceTone = "dark" | "light";

// `navItems` defines the 6 core RPG World Map realms (preserved for exploration store compatibility).
export const navItems = [
  { id: "home", label: "Home", surface: "dark" },
  { id: "about", label: "About", surface: "light" },
  { id: "expertise", label: "Stack", surface: "dark" },
  { id: "work", label: "Projects", surface: "light" },
  { id: "journey", label: "Journey", surface: "dark" },
  { id: "contact", label: "Contact", surface: "light" },
] as const;

export type SectionId = (typeof navItems)[number]["id"];

export const headerNavItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "expertise", label: "Stack" },
  { id: "work", label: "Projects" },
  { id: "journey", label: "Journey" },
  { id: "activity", label: "Activity" },
  { id: "certification", label: "Certification" },
  { id: "contact", label: "Contact" },
] as const;

export type PageSectionId = (typeof headerNavItems)[number]["id"];
