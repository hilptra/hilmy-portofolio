import type { SectionId } from "./navigation";

export type WorldLocationIcon =
  | "sky"
  | "village"
  | "workshop"
  | "archipelago"
  | "trail"
  | "portal";

export interface WorldLocation {
  id: SectionId;
  code: string;
  name: string;
  sectionLabel: string;
  description: string;
  guardians: string;
  icon: WorldLocationIcon;
}

export type QuestId =
  | "meet-developer"
  | "skill-explorer"
  | "project-hunter"
  | "quest-historian"
  | "full-journey";

export type AchievementId = "realm-explorer";

export interface RpgQuest {
  id: QuestId;
  title: string;
  description: string;
  requiredSections: readonly SectionId[];
  xpReward: number;
  achievementId?: AchievementId;
  achievementLabel?: string;
}

export const WORLD_LOCATIONS: readonly WorldLocation[] = [
  {
    id: "home",
    code: "01",
    name: "Sky Sanctuary",
    sectionLabel: "Hero",
    description: "Floating developer island and world entrance.",
    guardians: "Thor",
    icon: "sky",
  },
  {
    id: "about",
    code: "02",
    name: "Lore Village",
    sectionLabel: "About",
    description: "Player status, biography, and engineering principles.",
    guardians: "Spider-Man & Iron Man",
    icon: "village",
  },
  {
    id: "expertise",
    code: "03",
    name: "Arcane Workshop",
    sectionLabel: "Skills",
    description: "Interactive stack inventory and item lore inspector.",
    guardians: "Deadpool",
    icon: "workshop",
  },
  {
    id: "work",
    code: "04",
    name: "Project Archipelago",
    sectionLabel: "Projects",
    description: "Featured builds and full-stack case studies.",
    guardians: "Thor & Hulk",
    icon: "archipelago",
  },
  {
    id: "journey",
    code: "05",
    name: "Forest Trail",
    sectionLabel: "Experience",
    description: "Academic path, internship, and build milestones.",
    guardians: "Captain America & Black Panther",
    icon: "trail",
  },
  {
    id: "contact",
    code: "06",
    name: "Warp Portal",
    sectionLabel: "Contact",
    description: "Direct communication channels and portal gateway.",
    guardians: "Doctor Strange & Scarlet Witch",
    icon: "portal",
  },
] as const;

export const RPG_QUESTS: readonly RpgQuest[] = [
  {
    id: "meet-developer",
    title: "Meet the Developer",
    description: "Discover Sky Sanctuary and Lore Village.",
    requiredSections: ["home", "about"],
    xpReward: 50,
  },
  {
    id: "skill-explorer",
    title: "Skill Explorer",
    description: "Inspect the Arcane Workshop tech inventory.",
    requiredSections: ["expertise"],
    xpReward: 50,
  },
  {
    id: "project-hunter",
    title: "Project Hunter",
    description: "Explore the Project Archipelago showcase.",
    requiredSections: ["work"],
    xpReward: 75,
  },
  {
    id: "quest-historian",
    title: "Quest Historian",
    description: "Walk the Forest Trail through experience milestones.",
    requiredSections: ["journey"],
    xpReward: 50,
  },
  {
    id: "full-journey",
    title: "Full Journey",
    description: "Discover all six realms across the portfolio.",
    requiredSections: [
      "home",
      "about",
      "expertise",
      "work",
      "journey",
      "contact",
    ],
    xpReward: 125,
    achievementId: "realm-explorer",
    achievementLabel: "Realm Explorer",
  },
] as const;

export const MAX_QUEST_XP = RPG_QUESTS.reduce(
  (sum, quest) => sum + quest.xpReward,
  0,
);
