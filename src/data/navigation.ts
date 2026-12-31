export const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "expertise", label: "Stack" },
  { id: "work", label: "Projects" },
  { id: "journey", label: "Journey" },
  { id: "activity", label: "Activity" },
  { id: "certification", label: "Certification" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof navItems)[number]["id"];

export const headerNavItems = navItems;
