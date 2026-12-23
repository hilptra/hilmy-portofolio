import type { SectionId } from "./navigation";

export type ArchipelagoDepthLayer = "back" | "front";

export interface ArchipelagoRealmNode {
  sectionId: SectionId;
  code: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
  x: number;
  y: number;
  sizeClass: string;
  floatDelayMs: number;
  floatDurationMs: number;
  isPrimaryHub?: boolean;
}

export interface ArchipelagoSatelliteIsland {
  id: string;
  imageSrc: string;
  x: number;
  y: number;
  sizeClass: string;
  opacityClass: string;
  depthLayer: ArchipelagoDepthLayer;
  floatDelayMs: number;
  floatDurationMs: number;
}

export interface ArchipelagoCloud {
  id: string;
  imageSrc: string;
  x: number;
  y: number;
  sizeClass: string;
  opacityClass: string;
  depthLayer: ArchipelagoDepthLayer;
  driftDelayMs: number;
  driftDurationMs: number;
  driftDirection: "normal" | "reverse";
}

export interface ArchipelagoParticle {
  id: string;
  x: number;
  y: number;
  sizeClass: string;
  colorClass: string;
  depthLayer: ArchipelagoDepthLayer;
  delayMs: number;
  durationMs: number;
}

export const ARCHIPELAGO_REALM_NODES: readonly ArchipelagoRealmNode[] = [
  {
    sectionId: "home",
    code: "01",
    title: "Developer Sanctuary",
    imageSrc: "/images/voxel-assets/main-voxel-developer-island.png",
    imageAlt:
      "Developer Sanctuary main voxel island with character workstation and trees",
    x: 50,
    y: 49,
    sizeClass: "w-26 sm:w-36 lg:w-42",
    floatDelayMs: 0,
    floatDurationMs: 4100,
    isPrimaryHub: true,
  },
  {
    sectionId: "about",
    code: "02",
    title: "Lore Village",
    imageSrc: "/images/voxel-assets/main-island-cozy-cabin.png",
    imageAlt: "Lore Village cozy wooden cabin voxel island with chimney",
    x: 17,
    y: 48,
    sizeClass: "w-20 sm:w-26 lg:w-30",
    floatDelayMs: 650,
    floatDurationMs: 4500,
  },
  {
    sectionId: "expertise",
    code: "03",
    title: "Arcane Workshop",
    imageSrc: "/images/voxel-assets/main-island-multi-tier-workshop.png",
    imageAlt:
      "Arcane Workshop multi-tier voxel island with windmill, dish, and crystal",
    x: 76,
    y: 23,
    sizeClass: "w-20 sm:w-26 lg:w-30",
    floatDelayMs: 1200,
    floatDurationMs: 4800,
  },
  {
    sectionId: "work",
    code: "04",
    title: "Project Archipelago",
    imageSrc: "/images/voxel-assets/main-island-garden-bridge.png",
    imageAlt:
      "Project Archipelago voxel island with glowing cyan pool and wooden bridge",
    x: 83,
    y: 48,
    sizeClass: "w-20 sm:w-26 lg:w-30",
    floatDelayMs: 1750,
    floatDurationMs: 4300,
  },
  {
    sectionId: "journey",
    code: "05",
    title: "Forest Trail",
    imageSrc: "/images/voxel-assets/main-island-observatory-spire.png",
    imageAlt:
      "Forest Trail observatory voxel island with glowing cyan spire and telescope",
    x: 24,
    y: 23,
    sizeClass: "w-20 sm:w-26 lg:w-30",
    floatDelayMs: 900,
    floatDurationMs: 3900,
  },
  {
    sectionId: "activity",
    code: "06",
    title: "Lantern Plaza",
    imageSrc: "/images/voxel-assets/small-island-lantern-canopy.png",
    imageAlt:
      "Lantern Plaza voxel island with warm glowing canopy lanterns",
    x: 24,
    y: 72,
    sizeClass: "w-20 sm:w-26 lg:w-30",
    floatDelayMs: 1100,
    floatDurationMs: 4400,
  },
  {
    sectionId: "certification",
    code: "07",
    title: "Crystal Archive",
    imageSrc: "/images/voxel-assets/small-island-crystal-rocks.png",
    imageAlt:
      "Crystal Archive voxel island with glowing cyan crystal formations",
    x: 76,
    y: 72,
    sizeClass: "w-20 sm:w-26 lg:w-30",
    floatDelayMs: 1300,
    floatDurationMs: 4600,
  },
  {
    sectionId: "contact",
    code: "08",
    title: "Warp Portal",
    imageSrc: "/images/voxel-assets/small-island-mossy-ruin-arch.png",
    imageAlt:
      "Warp Portal mossy stone ruin archway voxel island with glowing brazier",
    x: 50,
    y: 82,
    sizeClass: "w-20 sm:w-26 lg:w-30",
    floatDelayMs: 1450,
    floatDurationMs: 4650,
  },
] as const;

export const ARCHIPELAGO_SATELLITE_ISLANDS: readonly ArchipelagoSatelliteIsland[] =
  [
    {
      id: "sat-tree",
      imageSrc: "/images/voxel-assets/small-voxel-island-tree.png",
      x: 37,
      y: 21,
      sizeClass: "w-10 sm:w-13 lg:w-15",
      opacityClass: "opacity-80",
      depthLayer: "back",
      floatDelayMs: 300,
      floatDurationMs: 4900,
    },
    {
      id: "sat-cherry",
      imageSrc: "/images/voxel-assets/small-island-cherry-blossom.png",
      x: 50,
      y: 19,
      sizeClass: "w-11 sm:w-14 lg:w-16",
      opacityClass: "opacity-85",
      depthLayer: "back",
      floatDelayMs: 1100,
      floatDurationMs: 5200,
    },
    {
      id: "sat-pine",
      imageSrc: "/images/voxel-assets/small-island-pine-mushrooms.png",
      x: 11,
      y: 36,
      sizeClass: "w-10 sm:w-13 lg:w-15",
      opacityClass: "opacity-80",
      depthLayer: "back",
      floatDelayMs: 1500,
      floatDurationMs: 5100,
    },
    {
      id: "sat-campfire",
      imageSrc: "/images/voxel-assets/small-island-campfire-rocks.png",
      x: 35,
      y: 36,
      sizeClass: "w-10 sm:w-13 lg:w-15",
      opacityClass: "opacity-85",
      depthLayer: "front",
      floatDelayMs: 950,
      floatDurationMs: 4200,
    },
    {
      id: "sat-rocks",
      imageSrc: "/images/voxel-assets/small-voxel-island-rocks.png",
      x: 65,
      y: 36,
      sizeClass: "w-10 sm:w-13 lg:w-15",
      opacityClass: "opacity-80",
      depthLayer: "front",
      floatDelayMs: 1350,
      floatDurationMs: 4400,
    },
    {
      id: "sat-autumn-well",
      imageSrc: "/images/voxel-assets/small-island-autumn-well.png",
      x: 36,
      y: 61,
      sizeClass: "w-10 sm:w-13 lg:w-15",
      opacityClass: "opacity-80",
      depthLayer: "front",
      floatDelayMs: 600,
      floatDurationMs: 4550,
    },
    {
      id: "sat-waterfall",
      imageSrc: "/images/voxel-assets/small-island-waterfall-rocks.png",
      x: 64,
      y: 61,
      sizeClass: "w-10 sm:w-13 lg:w-15",
      opacityClass: "opacity-85",
      depthLayer: "front",
      floatDelayMs: 1700,
      floatDurationMs: 4150,
    },
  ] as const;

export const ARCHIPELAGO_CLOUDS: readonly ArchipelagoCloud[] = [
  {
    id: "cloud-tower",
    imageSrc: "/images/voxel-assets/voxel-cloud-tall-tower.png",
    x: 50,
    y: 37,
    sizeClass: "w-24 sm:w-32 lg:w-40",
    opacityClass: "opacity-45",
    depthLayer: "back",
    driftDelayMs: 0,
    driftDurationMs: 13000,
    driftDirection: "normal",
  },
  {
    id: "cloud-base",
    imageSrc: "/images/voxel-assets/voxel-cloud.png",
    x: 16,
    y: 15,
    sizeClass: "w-18 sm:w-24 lg:w-28",
    opacityClass: "opacity-55",
    depthLayer: "back",
    driftDelayMs: 1200,
    driftDurationMs: 10500,
    driftDirection: "reverse",
  },
  {
    id: "cloud-crescent",
    imageSrc: "/images/voxel-assets/voxel-cloud-crescent.png",
    x: 84,
    y: 15,
    sizeClass: "w-18 sm:w-24 lg:w-28",
    opacityClass: "opacity-55",
    depthLayer: "back",
    driftDelayMs: 2400,
    driftDurationMs: 11800,
    driftDirection: "normal",
  },
  {
    id: "cloud-puff",
    imageSrc: "/images/voxel-assets/voxel-cloud-drifting-puff.png",
    x: 16,
    y: 84,
    sizeClass: "w-18 sm:w-24 lg:w-28",
    opacityClass: "opacity-50",
    depthLayer: "front",
    driftDelayMs: 800,
    driftDurationMs: 9600,
    driftDirection: "reverse",
  },
  {
    id: "cloud-twin",
    imageSrc: "/images/voxel-assets/voxel-cloud-twin-peak.png",
    x: 84,
    y: 84,
    sizeClass: "w-18 sm:w-24 lg:w-28",
    opacityClass: "opacity-50",
    depthLayer: "front",
    driftDelayMs: 1800,
    driftDurationMs: 11200,
    driftDirection: "normal",
  },
] as const;

export const ARCHIPELAGO_PARTICLES: readonly ArchipelagoParticle[] = [
  {
    id: "ap-back-1",
    x: 32,
    y: 31,
    sizeClass: "size-1",
    colorClass: "bg-sky-blue/75",
    depthLayer: "back",
    delayMs: 200,
    durationMs: 5200,
  },
  {
    id: "ap-back-2",
    x: 68,
    y: 32,
    sizeClass: "size-1",
    colorClass: "bg-warm-cream/65",
    depthLayer: "back",
    delayMs: 1100,
    durationMs: 5600,
  },
  {
    id: "ap-back-3",
    x: 27,
    y: 72,
    sizeClass: "size-1",
    colorClass: "bg-lavender/65",
    depthLayer: "back",
    delayMs: 1800,
    durationMs: 4900,
  },
  {
    id: "ap-back-4",
    x: 73,
    y: 71,
    sizeClass: "size-1",
    colorClass: "bg-turquoise/65",
    depthLayer: "back",
    delayMs: 650,
    durationMs: 5400,
  },
  {
    id: "ap-1",
    x: 41,
    y: 34,
    sizeClass: "size-1.5",
    colorClass: "bg-turquoise/80 shadow-[0_0_6px_rgba(56,217,197,0.6)]",
    depthLayer: "front",
    delayMs: 0,
    durationMs: 4400,
  },
  {
    id: "ap-2",
    x: 59,
    y: 36,
    sizeClass: "size-1",
    colorClass: "bg-pixel-yellow/85 shadow-[0_0_6px_rgba(255,230,109,0.65)]",
    depthLayer: "front",
    delayMs: 700,
    durationMs: 4800,
  },
  {
    id: "ap-3",
    x: 29,
    y: 54,
    sizeClass: "size-1.5",
    colorClass: "bg-sky-blue/75",
    depthLayer: "front",
    delayMs: 1300,
    durationMs: 5100,
  },
  {
    id: "ap-4",
    x: 71,
    y: 55,
    sizeClass: "size-1",
    colorClass: "bg-meadow-green/80",
    depthLayer: "front",
    delayMs: 450,
    durationMs: 4300,
  },
  {
    id: "ap-5",
    x: 44,
    y: 66,
    sizeClass: "size-1.5",
    colorClass: "bg-lavender/75",
    depthLayer: "front",
    delayMs: 1600,
    durationMs: 4700,
  },
  {
    id: "ap-6",
    x: 56,
    y: 64,
    sizeClass: "size-1",
    colorClass: "bg-warm-cream/75",
    depthLayer: "front",
    delayMs: 950,
    durationMs: 4200,
  },
] as const;

export const ARCHIPELAGO_ROUTES: readonly (readonly [SectionId, SectionId])[] =
  [
    ["home", "journey"],
    ["home", "expertise"],
    ["home", "about"],
    ["home", "work"],
    ["home", "activity"],
    ["home", "certification"],
    ["home", "contact"],
    ["activity", "contact"],
    ["certification", "contact"],
  ] as const;
