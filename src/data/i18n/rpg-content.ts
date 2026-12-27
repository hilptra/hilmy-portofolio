import type { SectionId } from "@/data/navigation";
import {
  HIDDEN_COLLECTIBLES,
  RPG_QUESTS,
  WORLD_LOCATIONS,
  type CollectibleId,
  type HiddenCollectible,
  type QuestId,
  type RpgQuest,
  type WorldLocation,
} from "@/data/rpg-exploration";
import {
  ARCHIPELAGO_REALM_NODES,
  type ArchipelagoRealmNode,
} from "@/data/world-map-archipelago";
import type { Locale } from "@/lib/i18n/locale-store";

const WORLD_LOCATIONS_ID: Record<
  SectionId,
  Pick<WorldLocation, "name" | "sectionLabel" | "description" | "guardians">
> = {
  home: {
    name: "Sky Sanctuary",
    sectionLabel: "Beranda",
    description: "Pulau utama developer dan gerbang masuk dunia.",
    guardians: "Thor",
  },
  about: {
    name: "Lore Village",
    sectionLabel: "Tentang",
    description: "Status pemain, biografi, pendidikan, dan prinsip rekayasa.",
    guardians: "Spider-Man & Iron Man",
  },
  expertise: {
    name: "Arcane Workshop",
    sectionLabel: "Keahlian",
    description: "Inventaris stack teknologi dan inspektor item.",
    guardians: "Deadpool",
  },
  work: {
    name: "Project Archipelago",
    sectionLabel: "Proyek",
    description: "Katalog proyek pilihan dan studi kasus full-stack.",
    guardians: "Thor & Hulk",
  },
  journey: {
    name: "Forest Trail",
    sectionLabel: "Pengalaman",
    description: "Pengalaman profesional dan riwayat perjalanan karier.",
    guardians: "Captain America & Black Panther",
  },
  activity: {
    name: "Lantern Plaza",
    sectionLabel: "Aktivitas",
    description: "Kontribusi organisasi, relawan, dan riset akademik.",
    guardians: "Komunitas & Riset",
  },
  certification: {
    name: "Crystal Archive",
    sectionLabel: "Sertifikasi",
    description: "Sertifikasi terverifikasi dan kredensial pembelajaran.",
    guardians: "Arsip Pengetahuan",
  },
  contact: {
    name: "Warp Portal",
    sectionLabel: "Kontak",
    description: "Kanal komunikasi langsung dan gerbang portal.",
    guardians: "Doctor Strange & Scarlet Witch",
  },
};

export function getWorldLocations(locale: Locale): readonly WorldLocation[] {
  if (locale === "en") return WORLD_LOCATIONS;
  return WORLD_LOCATIONS.map((loc) => ({
    ...loc,
    ...WORLD_LOCATIONS_ID[loc.id],
  }));
}

const QUESTS_ID: Record<
  QuestId,
  Pick<RpgQuest, "title" | "description" | "achievementLabel">
> = {
  "meet-developer": {
    title: "Kenali Developer",
    description: "Temukan Sky Sanctuary dan Lore Village.",
  },
  "skill-explorer": {
    title: "Penjelajah Keahlian",
    description: "Periksa inventaris teknologi di Arcane Workshop.",
  },
  "project-hunter": {
    title: "Pemburu Proyek",
    description: "Jelajahi katalog Project Archipelago.",
  },
  "quest-historian": {
    title: "Sejarawan Quest",
    description: "Telusuri Forest Trail untuk riwayat pengalaman.",
  },
  "activity-enthusiast": {
    title: "Penggiat Aktivitas",
    description: "Jelajahi aktivitas, organisasi, dan riset di Lantern Plaza.",
  },
  "knowledge-keeper": {
    title: "Penjaga Pengetahuan",
    description: "Telusuri sertifikasi dan pencapaian di Crystal Archive.",
  },
  "portal-messenger": {
    title: "Utusan Portal",
    description: "Kunjungi Warp Portal dan temukan jalur kontak yang tersedia.",
  },
  "full-journey": {
    title: "Perjalanan Penuh",
    description: "Temukan seluruh delapan realm di portfolio ini.",
    achievementLabel: "Realm Explorer",
  },
};

export function getRpgQuests(locale: Locale): readonly RpgQuest[] {
  if (locale === "en") return RPG_QUESTS;
  return RPG_QUESTS.map((quest) => ({
    ...quest,
    ...QUESTS_ID[quest.id],
  }));
}

const COLLECTIBLES_ID: Record<
  CollectibleId,
  Pick<HiddenCollectible, "name" | "description" | "hint">
> = {
  "arc-reactor": {
    name: "Arc Reactor",
    description:
      "Inti energi bersih miniatur yang menggerakkan modul UI interaktif.",
    hint: "Periksa kartu Player Status di Lore Village.",
  },
  "spider-token": {
    name: "Spider Token",
    description:
      "Emblem jaring tenun yang tertinggal di tepian Adventurer Biography.",
    hint: "Lihat di dekat header bagian Lore Village.",
  },
  "mjolnir-fragment": {
    name: "Mjolnir Fragment",
    description:
      "Pecahan logam Uru bermuatan petir dari jembatan Archipelago.",
    hint: "Cari di sekitar header Project Archipelago.",
  },
  "infinity-shard": {
    name: "Infinity Shard",
    description:
      "Kristal dimensional bercahaya yang beresonansi di sisi Warp Portal.",
    hint: "Periksa sudut atas panggung Warp Portal.",
  },
};

export function getHiddenCollectibles(
  locale: Locale,
): readonly HiddenCollectible[] {
  if (locale === "en") return HIDDEN_COLLECTIBLES;
  return HIDDEN_COLLECTIBLES.map((item) => ({
    ...item,
    ...COLLECTIBLES_ID[item.id],
  }));
}

export function getArchipelagoRealmNodes(
  locale: Locale,
): readonly ArchipelagoRealmNode[] {
  if (locale === "en") return ARCHIPELAGO_REALM_NODES;
  return ARCHIPELAGO_REALM_NODES.map((node) => ({
    ...node,
    title: WORLD_LOCATIONS_ID[node.sectionId].name,
  }));
}
