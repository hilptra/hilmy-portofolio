export type SurfaceTone = "dark" | "light";

export const navItems = [
  { id: "home", label: "Home", surface: "dark" },
  { id: "about", label: "About", surface: "light" },
  { id: "expertise", label: "Stack", surface: "dark" },
  { id: "work", label: "Projects", surface: "light" },
  { id: "journey", label: "Journey", surface: "dark" },
  { id: "activity", label: "Activity", surface: "dark" },
  { id: "certification", label: "Certification", surface: "dark" },
  { id: "contact", label: "Contact", surface: "light" },
] as const;

export type SectionId = (typeof navItems)[number]["id"];
export const RPG_REALM_IDS: readonly SectionId[] = navItems.map(
  (item) => item.id,
);

export const headerNavItems = navItems;
export type PageSectionId = SectionId;
