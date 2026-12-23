export type HeroSpriteKey =
  | "spiderman"
  | "ironman"
  | "thor"
  | "hulk"
  | "deadpool"
  | "cap"
  | "panther";

export type HeroSpriteState =
  | "idle"
  | "walk"
  | "run"
  | "jump"
  | "special"
  | "react";

export interface HeroSpriteDefinition {
  readonly key: HeroSpriteKey;
  readonly name: string;
  readonly action: string;
  readonly palette: Readonly<Record<string, string>>;
  readonly base: readonly string[];
  readonly special: readonly string[];
}

export interface SpritePixel {
  readonly x: number;
  readonly y: string;
  readonly fill: string;
}

export const HERO_SPRITE_STATES: readonly HeroSpriteState[] = [
  "idle",
  "walk",
  "run",
  "jump",
  "special",
  "react",
] as const;

export const HERO_SPRITES: Readonly<Record<HeroSpriteKey, HeroSpriteDefinition>> =
  {
    spiderman: {
      key: "spiderman",
      name: "Spider-Man",
      action: "Web-Swing",
      palette: { K: "#0D1024", R: "#FF4D4D", B: "#2B6CB0", W: "#FFF4DC" },
      base: [
        ".....KKKKKK.....",
        "....KRRRRRRK....",
        "...KRRRRRRRRK...",
        "...KRWWKKWWRK...",
        "...KRWWKKWWRK...",
        "...KRRRRRRRRK...",
        "....KRRRRRRK....",
        "...KBBKKKKBBK...",
        "..KBRRRRRRRRBK..",
        "..KBRRBRRBRRBK..",
        "..KBBKRRRRKBBK..",
        "....KBBBBBBK....",
        "....KBB..BBK....",
        "...KRRK..KRRK...",
        "...KRRK..KRRK...",
        "...KKK....KKK...",
      ],
      special: [
        "........W.......",
        ".......W.KKKKKK.",
        "......W.KRRRRRRK",
        ".....W.KRRRRRRRR",
        "....W..KRWWKKWWR",
        "...W...KRRRRRRRR",
        "..W....KBBKKKKBB",
        ".W....KBRRRRRRRB",
        "......KBRRBRRBRR",
        ".......KBBBBBBK.",
        "......KBB....BBK",
        ".....KRRK....KRR",
        ".....KKK......KK",
        "................",
        "................",
        "................",
      ],
    },
    ironman: {
      key: "ironman",
      name: "Iron Man",
      action: "Repulsor Boost",
      palette: {
        K: "#0D1024",
        R: "#E53E3E",
        G: "#FFE66D",
        C: "#38D9C5",
        O: "#FFB84D",
      },
      base: [
        ".....KKKKKK.....",
        "....KRRRRRRK....",
        "...KRRGGGGRRK...",
        "...KRGCGGCGGR...",
        "...KRRGGGGRRK...",
        "....KRRRRRRK....",
        "...KRRRRRRRRK...",
        "..KGRRCCCCRRGK..",
        "..KGRRRRRRRRGK..",
        "..K.KRRRRRRK.K..",
        "....KGRRRRGK....",
        "....KRR..RRK....",
        "....KGG..GGK....",
        "...KRRK..KRRK...",
        "...KKK....KKK...",
        "................",
      ],
      special: [
        ".....KKKKKK.....",
        "....KRRRRRRK....",
        "...KRRGGGGRRK...",
        "...KRGCGGCGGR...",
        "...KRRGGGGRRK...",
        "....KRRRRRRK....",
        "..KKRRRRRRRRKK..",
        ".KCCGRCCCCRGCCK.",
        "..KKRRRRRRRRKK..",
        "....KGRRRRGK....",
        "....KRR..RRK....",
        "....KGG..GGK....",
        "...KRRK..KRRK...",
        "...KOOK..KOOK...",
        "...KGGK..KGGK...",
        "....OO....OO....",
      ],
    },
    thor: {
      key: "thor",
      name: "Thor",
      action: "Mjolnir Strike",
      palette: {
        K: "#0D1024",
        Y: "#FFE66D",
        S: "#CBD5E0",
        R: "#FF6B6B",
        B: "#2B6CB0",
        W: "#FFF4DC",
        L: "#74C0FC",
      },
      base: [
        "....KYYYYYYK....",
        "...KYYYYYYYYK...",
        "...KYWKKKKWYK...",
        "...KYYYYYYYYK...",
        "..KRKSSSSSSKRK..",
        ".KRRKSSWWSSKRRK.",
        ".KRRKSSSSSSKRRK.",
        ".KRRKBBBBBBKRRK.",
        "..KK.KSSSSK..KKK",
        "....KBB..BBK.KSS",
        "....KBB..BBK.KSS",
        "....KSS..SSK..KK",
        "...KBBK..KBBK...",
        "...KKK....KKK...",
        "................",
        "................",
      ],
      special: [
        "..........L.KSSS",
        ".........L..KSSS",
        "....KYYYYYYK.KKK",
        "...KYYYYYYYYK.K.",
        "...KYWKKKKWYK...",
        "..KRKSSSSSSKRK..",
        ".KRRKSSWWSSKRRK.",
        ".KRRKSSSSSSKRRK.",
        "..KKKBBBBBBKK...",
        "....KBB..BBK....",
        "....KBB..BBK....",
        "....KSS..SSK....",
        "...KBBK..KBBK...",
        "...KKK....KKK...",
        "................",
        "................",
      ],
    },
    hulk: {
      key: "hulk",
      name: "Hulk",
      action: "Heavy Smash",
      palette: {
        K: "#0D1024",
        H: "#48BB78",
        G: "#8CE99A",
        P: "#B197FC",
        W: "#FFF4DC",
      },
      base: [
        "...KKKKKKKKKK...",
        "..KKKKKKKKKKKK..",
        "..KHHHHHHHHHHK..",
        "..KHWKKKKKKWHK..",
        "..KHHHHHHHHHHK..",
        ".KGGGGGGGGGGGGK.",
        "KGGHHHHHHHHHHGGK",
        "KGGHHHHHHHHHHGGK",
        "KGGKHHHHHHHHKGGK",
        ".KK.KPPPPPPK.KK.",
        "....KPPPPPPK....",
        "....KPP..PPK....",
        "...KHHK..KHHK...",
        "...KHHK..KHHK...",
        "..KKKK....KKKK..",
        "................",
      ],
      special: [
        "................",
        "..KKKKKKKKKKKK..",
        "..KHHHHHHHHHHK..",
        "..KHWKKKKKKWHK..",
        "..KHHHHHHHHHHK..",
        "KGGGGGGGGGGGGGGK",
        "KGGHHHHHHHHHHGGK",
        "KGGKHHHHHHHHKGGK",
        ".KK.KPPPPPPK.KK.",
        "....KPPPPPPK....",
        "...KPP....PPK...",
        "..KHHK....KHHK..",
        "..KKK......KKK..",
        ".W..G......G..W.",
        "................",
        "................",
      ],
    },
    deadpool: {
      key: "deadpool",
      name: "Deadpool",
      action: "Katana Quip",
      palette: { K: "#0D1024", R: "#E53E3E", W: "#FFF4DC", S: "#CBD5E0" },
      base: [
        "..S..KKKKKK..S..",
        "...SKRRRRRRKS...",
        "...KRRRRRRRRK...",
        "...KRKWKKWKRK...",
        "...KRKWKKWKRK...",
        "...KRRRRRRRRK...",
        "....KRRRRRRK....",
        "...KRRKKKKRRK...",
        "..KRRRRKKRRRRK..",
        "..KRRKRRRRKRRK..",
        "....KRRRRRRK....",
        "....KRR..RRK....",
        "....KKK..KKK....",
        "...KRRK..KRRK...",
        "...KKK....KKK...",
        "................",
      ],
      special: [
        "S....KKKKKK....S",
        ".S..KRRRRRRK..S.",
        "..S.KRRRRRRK.S..",
        "...KRRRRRRRRK...",
        "...KRKWKKWKRK...",
        "...KRRRRRRRRK...",
        "...KRRKKKKRRK...",
        "..KRRRRKKRRRRK..",
        ".KRRKRRRRRRKRRK.",
        "....KRRRRRRK....",
        "....KRR..RRK....",
        "....KKK..KKK....",
        "...KRRK..KRRK...",
        "...KKK....KKK...",
        "................",
        "................",
      ],
    },
    cap: {
      key: "cap",
      name: "Captain America",
      action: "Shield Guard",
      palette: {
        K: "#0D1024",
        B: "#3182CE",
        W: "#FFF4DC",
        R: "#FF6B6B",
        S: "#74C0FC",
      },
      base: [
        ".....KKKKKK.....",
        "....KBBBBBBK....",
        "...KBBWBBWBBK...",
        "...KBBWWWWBBK...",
        "...KWWWWWWWWK...",
        "....KBBBBBBK....",
        "..KKBBBBBBBBK...",
        ".KRRKBBWWBBKBK..",
        "KRWRKBBBBBBKBK..",
        "KRBRKRRRRRRKBK..",
        ".KRRKBBBBBBK....",
        "..KK.KBB.BBK....",
        "....KBB..BBK....",
        "...KRRK..KRRK...",
        "...KKK....KKK...",
        "................",
      ],
      special: [
        ".....KKKKKK.....",
        "....KBBBBBBK....",
        "...KBBWBBWBBK...",
        "...KBBWWWWBBK...",
        "...KWWWWWWWWK...",
        "....KBBBBBBK....",
        "...KBBBBBBBBKK..",
        "..KBBWWBBBBKRRK.",
        "..KBBBBBBBBKRWRK",
        "..KRRRRRRRRKRBRK",
        "....KBBBBBBKRRK.",
        "....KBB..BBKK...",
        "...KBBK..KBBK...",
        "...KRRK..KRRK...",
        "...KKK....KKK...",
        "................",
      ],
    },
    panther: {
      key: "panther",
      name: "Black Panther",
      action: "Vibranium Dash",
      palette: { K: "#0D1024", D: "#29294B", L: "#B197FC", W: "#FFF4DC" },
      base: [
        "....KK....KK....",
        "....KDK..KDK....",
        "...KDDDDDDDDK...",
        "...KDWWKKWWDK...",
        "...KDDDDDDDDK...",
        "....KDDDDDDK....",
        "...KDDLLLLDDK...",
        "..KDDDDDDDDDDK..",
        "..KDDKDDDDKDDK..",
        "..KWK.KDDK.KWK..",
        "....KDDDDDDK....",
        "....KDD..DDK....",
        "....KDD..DDK....",
        "...KDDK..KDDK...",
        "...KKK....KKK...",
        "................",
      ],
      special: [
        "....KK....KK....",
        "....KDK..KDK....",
        "...KDDDDDDDDK...",
        "...KDWWKKWWDK...",
        "...KDDDDDDDDK...",
        "..LKDDLLLLDDKL..",
        ".LLKDDDDDDDDKLL.",
        "W..KDDKDDKDDK..W",
        "W...KDDDDDDK...W",
        "....KDD..DDK....",
        "...KDDK..KDDK...",
        "...KKK....KKK...",
        "................",
        "................",
        "................",
        "................",
      ],
    },
  };

export const HERO_SPRITE_KEYS: readonly HeroSpriteKey[] = Object.keys(
  HERO_SPRITES,
) as HeroSpriteKey[];

export interface StaticSpritePixel {
  readonly x: number;
  readonly y: number;
  readonly fill: string;
}

const staticPixelCache = new Map<string, readonly StaticSpritePixel[]>();

function parseGridPixels(
  grid: readonly string[],
  palette: Readonly<Record<string, string>>,
): readonly StaticSpritePixel[] {
  const pixels: StaticSpritePixel[] = [];
  for (let y = 0; y < grid.length; y += 1) {
    const row = grid[y];
    for (let x = 0; x < row.length; x += 1) {
      const ch = row[x];
      const fill = palette[ch];
      if (ch !== "." && fill) {
        pixels.push({ x, y, fill });
      }
    }
  }
  return pixels;
}

/**
 * Returns cached static 16x16 pixel coordinates for a hero's base or special
 * grid so frame/state transitions never re-parse the 16x16 ASCII grid.
 */
export function getStaticSpritePixels(
  heroKey: HeroSpriteKey,
  isSpecial: boolean,
): readonly StaticSpritePixel[] {
  const cacheKey = `${heroKey}:${isSpecial ? "special" : "base"}`;
  const cached = staticPixelCache.get(cacheKey);
  if (cached) return cached;

  const sprite = HERO_SPRITES[heroKey];
  const grid = isSpecial ? sprite.special : sprite.base;
  const parsed = parseGridPixels(grid, sprite.palette);
  staticPixelCache.set(cacheKey, parsed);
  return parsed;
}

/**
 * Returns the vertical SVG user-unit shift for a given sprite state and frame.
 */
export function getSpriteYShift(
  state: HeroSpriteState = "idle",
  frame = 0,
): number {
  if (state === "idle" && frame % 2 === 1) return -0.35;
  if (state === "walk") return frame % 2 === 0 ? -0.4 : 0.3;
  if (state === "jump") return -1.2;
  return 0;
}

/**
 * Resolves the 16x16 pixel rects for a hero sprite, matching the Stitch
 * `buildSpriteSvg` frame offset rules for idle, walk, jump, and special.
 */
export function getSpritePixels(
  heroKey: HeroSpriteKey,
  state: HeroSpriteState = "idle",
  frame = 0,
): SpritePixel[] {
  const basePixels = getStaticSpritePixels(heroKey, state === "special");
  const yShift = getSpriteYShift(state, frame);

  return basePixels.map((pixel) => ({
    x: pixel.x,
    y: (pixel.y + yShift).toFixed(2),
    fill: pixel.fill,
  }));
}
