import type { SectionId } from "./navigation";

export type WorldLocationIcon =
  | "sky"
  | "village"
  | "workshop"
  | "archipelago"
  | "trail"
  | "activity"
  | "certification"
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
  | "activity-enthusiast"
  | "knowledge-keeper"
  | "portal-messenger"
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
    description: "Professional experience and career milestones.",
    guardians: "Captain America & Black Panther",
    icon: "trail",
  },
  {
    id: "activity",
    code: "06",
    name: "Lantern Plaza",
    sectionLabel: "Activity",
    description: "Organizational, volunteer, and academic research contributions.",
    guardians: "Community & Research",
    icon: "activity",
  },
  {
    id: "certification",
    code: "07",
    name: "Crystal Archive",
    sectionLabel: "Certification",
    description: "Verified certifications and structured learning milestones.",
    guardians: "Knowledge Archive",
    icon: "certification",
  },
  {
    id: "contact",
    code: "08",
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
    id: "activity-enthusiast",
    title: "Activity Enthusiast",
    description: "Explore the developer's activities in Lantern Plaza.",
    requiredSections: ["activity"],
    xpReward: 25,
  },
  {
    id: "knowledge-keeper",
    title: "Knowledge Keeper",
    description: "Explore certifications and achievements in Crystal Archive.",
    requiredSections: ["certification"],
    xpReward: 25,
  },
  {
    id: "portal-messenger",
    title: "Portal Messenger",
    description: "Visit Warp Portal and discover available contact methods.",
    requiredSections: ["contact"],
    xpReward: 25,
  },
  {
    id: "full-journey",
    title: "Full Journey",
    description: "Discover all eight realms across the portfolio.",
    requiredSections: [
      "home",
      "about",
      "expertise",
      "work",
      "journey",
      "activity",
      "certification",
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

export type CollectibleId =
  | "arc-reactor"
  | "spider-token"
  | "mjolnir-fragment"
  | "infinity-shard";

export interface HiddenCollectible {
  id: CollectibleId;
  name: string;
  description: string;
  sectionId: SectionId;
  xpReward: number;
  hint: string;
}

export const HIDDEN_COLLECTIBLES: readonly HiddenCollectible[] = [
  {
    id: "arc-reactor",
    name: "Arc Reactor",
    description:
      "A miniaturized clean-energy core powering interactive UI modules.",
    sectionId: "about",
    xpReward: 25,
    hint: "Inspect the Player Status card in Lore Village.",
  },
  {
    id: "spider-token",
    name: "Spider Token",
    description:
      "A woven web emblem dropped along the Adventurer Biography ledge.",
    sectionId: "about",
    xpReward: 25,
    hint: "Look near the Lore Village section header.",
  },
  {
    id: "mjolnir-fragment",
    name: "Mjolnir Fragment",
    description:
      "An Uru metal shard charged with lightning from the Archipelago bridge.",
    sectionId: "work",
    xpReward: 25,
    hint: "Search around the Project Archipelago header.",
  },
  {
    id: "infinity-shard",
    name: "Infinity Shard",
    description:
      "A luminescent dimensional crystal humming beside the Warp Portal.",
    sectionId: "contact",
    xpReward: 25,
    hint: "Check the upper corner of the Warp Portal stage.",
  },
] as const;

export const MAX_COLLECTIBLE_XP = HIDDEN_COLLECTIBLES.reduce(
  (sum, item) => sum + item.xpReward,
  0,
);

export const MAX_TOTAL_XP = MAX_QUEST_XP + MAX_COLLECTIBLE_XP;
