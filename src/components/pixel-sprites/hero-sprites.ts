export type HeroSpriteKey =
  | "spiderman"
  | "ironman"
  | "thor"
  | "hulk"
  | "deadpool"
  | "cap"
  | "panther"
  | "antman"
  | "wasp"
  | "vision"
  | "loki"
  | "strange"
  | "witch";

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
    antman: {
      key: "antman",
      name: "Ant-Man",
      action: "Quantum Shift",
      palette: {
        K: "#0D1024",
        R: "#E11D48",
        D: "#1E243B",
        S: "#CBD5E1",
        C: "#38D9C5",
      },
      base: [
        ".....KKKKKK.....",
        "....KSSSSSSK....",
        "...KSSRKKRSSK...",
        "...KSSCCCCSSK...",
        "...KSSSKKSSSK...",
        "....KSSSSSSK....",
        "...KDDKKKKDDK...",
        "..KDRRRRRRRRDK..",
        "..KDRKDDDDKRDK..",
        "..KDDKRRRRKDDK..",
        "..K.KDDDDDDK.K..",
        "....KRRKKRRK....",
        "....KDDKKDDK....",
        "....KDDKKDDK....",
        "....KKKKKKKK....",
        "................",
      ],
      special: [
        ".......KK.......",
        ".....KSSSSK.....",
        "....KSRKKRSK....",
        "....KSCCCCSK....",
        "....KSSKKSSK....",
        ".....KSSSSK.....",
        "...CKDRRRRDKC...",
        "..CCKDDDDDDKCC..",
        "...CKRRRRRRKC...",
        "....KDDKKDDK....",
        "....KRRKKRRK....",
        "....KDDKKDDK....",
        "....KKKKKKKK....",
        "................",
        "................",
        "................",
      ],
    },
    wasp: {
      key: "wasp",
      name: "Wasp",
      action: "Wing Blast",
      palette: {
        K: "#0D1024",
        D: "#1A202C",
        Y: "#FFE66D",
        R: "#E11D48",
        W: "#74C0FC",
        S: "#FFF4DC",
      },
      base: [
        ".....KKKKKK.....",
        "....KDDDDDDK....",
        "...KDDYYYYDDK...",
        "...KDDSSSSDDK...",
        ".WWKDDDDDDDDKWW.",
        "WWWWKYYYYYYKWWWW",
        "WW.KDRRRRRRDK.WW",
        "...KDDYYYYDDK...",
        "....KDDDDDDK....",
        "....KDRKKRDK....",
        "....KYYKKYYK....",
        "....KDDKKDDK....",
        "....KDDKKDDK....",
        "....KKKKKKKK....",
        "................",
        "................",
      ],
      special: [
        "WW...KKKKKK...WW",
        "WWW.KDDDDDDK.WWW",
        "WW.KDDYYYYDDK.WW",
        "...KDDSSSSDDK...",
        "..KDRRRRRRRRDK..",
        ".KYYDDDDDDDDYYK.",
        "....KYYYYYYK....",
        "....KDRKKRDK....",
        "....KYYKKYYK....",
        "....KDDKKDDK....",
        "....KDDKKDDK....",
        "....KKKKKKKK....",
        "................",
        "................",
        "................",
        "................",
      ],
    },
    vision: {
      key: "vision",
      name: "Vision",
      action: "Mind Stone Beam",
      palette: {
        K: "#0D1024",
        R: "#DC2626",
        G: "#2F855A",
        Y: "#FFE66D",
        C: "#38D9C5",
      },
      base: [
        ".....KKKKKK.....",
        "....KGGGGGGK....",
        "...KGRRYYRRGK...",
        "...KRRRRRRRRK...",
        "...KRCCKKCCRK...",
        "...KRRRRRRRRK...",
        "..YYKGGGGGGKYY..",
        ".YYKGGYYYYGGKYY.",
        ".YYKGGGGGGGGKYY.",
        ".YY.KGGYYGGK.YY.",
        ".Y..KGGGGGGK..Y.",
        "....KYYKKYYK....",
        "....KGGKKGGK....",
        "....KGGKKGGK....",
        "....KKKKKKKK....",
        "................",
      ],
      special: [
        ".....KKKKKK.....",
        "....KGGGGGGK....",
        "...KGRYYYYRGK...",
        "...KRRYYYYRRK...",
        "...KRCCKKCCRK...",
        "...KRRRRRRRRK...",
        ".YYYKGGGGGGKYYY.",
        "YYY.KGGYYGGK.YYY",
        "YY..KGGGGGGK..YY",
        "....KGGYYGGK....",
        "....KYYKKYYK....",
        "....KGGKKGGK....",
        "....KGGKKGGK....",
        "....KKKKKKKK....",
        "................",
        "................",
      ],
    },
    loki: {
      key: "loki",
      name: "Loki",
      action: "Illusion Trick",
      palette: {
        K: "#0D1024",
        Y: "#FBBF24",
        G: "#15803D",
        D: "#14532D",
        S: "#FDE68A",
        C: "#8CE99A",
      },
      base: [
        "..YY........YY..",
        "..KYY..KK..YYK..",
        "...KYYKYYKYYK...",
        "....KYYYYYYK....",
        "....KSSSSSSK....",
        "....KSKSSKSK....",
        "...KGGGGGGGGK...",
        "..KDGYYYYYYGDK..",
        "..KDGGGGGGGGDK..",
        "..KD.KGGGGK.DK..",
        "..K..KGGGGK..K..",
        "....KYYKKYYK....",
        "....KDDKKDDK....",
        "....KDDKKDDK....",
        "....KKKKKKKK....",
        "................",
      ],
      special: [
        "..YY........YY..",
        "..KYY..KK..YYK..",
        "...KYYKYYKYYK...",
        "....KYYYYYYK....",
        "....KSSSSSSK....",
        "....KSKSSKSK....",
        ".CCKGGGGGGGGKCC.",
        "CC.KDGYYYYGDK.CC",
        "...KDGGGGGGDK...",
        "....KGGYYGGK....",
        "....KYYKKYYK....",
        "....KDDKKDDK....",
        "....KDDKKDDK....",
        "....KKKKKKKK....",
        "................",
        "................",
      ],
    },
    strange: {
      key: "strange",
      name: "Doctor Strange",
      action: "Eldritch Mandala",
      palette: {
        K: "#0D1024",
        H: "#2B1E1A",
        S: "#E2E8F0",
        F: "#FCD5B5",
        G: "#1E1614",
        R: "#DC2626",
        D: "#991B1B",
        B: "#1D4ED8",
        N: "#1E3A8A",
        Y: "#FFE66D",
        E: "#10B981",
        O: "#FB923C",
      },
      base: [
        ".....KKKKKK.....",
        "....KHHHHHHK....",
        "...KSHHHHHHSK...",
        "...KHFKFFKFHK...",
        "..RRKFFGGFFKRR..",
        ".RRDKFFGGFFKDRR.",
        ".RDKKBBYYBBKKDR.",
        ".RDKBBBBBBBBKDR.",
        ".RDKBNYYYYNBKDR.",
        ".R.KBBBBBBBBK.R.",
        "....KNNKKNNK....",
        "....KNNKKNNK....",
        "....KNNKKNNK....",
        "....KKKKKKKK....",
        "................",
        "................",
      ],
      special: [
        ".....KKKKKK.....",
        "....KHHHHHHK....",
        "...KSHHHHHHSK...",
        ".OO.KHFKFFKFH.OO",
        "OYYRKFFGGFFKRYYO",
        ".ORRKFFGGFFKRRO.",
        ".RDKKBBEEBBKKDR.",
        ".RDKBBBYYBBBKDR.",
        ".R.KBNYYYYNBK.R.",
        "....KBBBBBBK....",
        "....KNNKKNNK....",
        "....KNNKKNNK....",
        "....KKKKKKKK....",
        "................",
        "................",
        "................",
      ],
    },
    witch: {
      key: "witch",
      name: "Scarlet Witch",
      action: "Chaos Magic",
      palette: {
        K: "#0D1024",
        R: "#EF4444",
        D: "#991B1B",
        H: "#9A3412",
        F: "#FCD5B5",
        P: "#F472B6",
        Y: "#FFE66D",
      },
      base: [
        "...KK......KK...",
        "...KRK.KK.KRK...",
        "...KRRRRRRRRK...",
        "..KHHFFFFFFHHK..",
        "..KHHFKFFKFHHK..",
        "..KHHFFFFFFHHK..",
        "..KHHKKRRKKHHK..",
        "..KHRRRRRRRRHK..",
        "..KDRRDDDDDRDK..",
        "..KD.KRRRRK.DK..",
        "....KDDDDDDK....",
        "....KRRKKRRK....",
        "....KDDKKDDK....",
        "....KDDKKDDK....",
        "....KKKKKKKK....",
        "................",
      ],
      special: [
        "...KK......KK...",
        "...KRK.KK.KRK...",
        "...KRRRRRRRRK...",
        ".PPKHHFFFFHHKPP.",
        "PRPKHFKFFKFHKPRP",
        ".PPKHHFFFFHHKPP.",
        "..KHHKKRRKKHHK..",
        "..KHRRRRRRRRHK..",
        "..KDRRDDDDDRDK..",
        "....KRRRRRRK....",
        "....KDDDDDDK....",
        "....KRRKKRRK....",
        "....KDDKKDDK....",
        "....KKKKKKKK....",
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
  readonly width: number;
  readonly height: number;
  readonly fill: string;
}

const staticPixelCache = new Map<string, readonly StaticSpritePixel[]>();

export interface MergedGridRect<TKey extends string = string> {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly key: TKey;
}

/**
 * Merges contiguous same-key cells on a 2D ASCII pixel grid into non-overlapping
 * axis-aligned rectangles while respecting transparent (`.`) and boundary edges.
 */
export function mergeGridRectangles<TKey extends string>(
  grid: readonly string[],
  resolveKey: (ch: string) => TKey | null,
): readonly MergedGridRect<TKey>[] {
  const height = grid.length;
  const width = grid[0]?.length ?? 0;
  const visited: boolean[][] = Array.from({ length: height }, () =>
    Array<boolean>(width).fill(false),
  );
  const rects: MergedGridRect<TKey>[] = [];

  for (let y = 0; y < height; y += 1) {
    const row = grid[y];
    for (let x = 0; x < row.length; x += 1) {
      if (visited[y][x]) continue;
      const key = resolveKey(row[x]);
      if (key === null) continue;

      let rectW = 1;
      while (
        x + rectW < row.length &&
        !visited[y][x + rectW] &&
        resolveKey(row[x + rectW]) === key
      ) {
        rectW += 1;
      }

      let rectH = 1;
      while (y + rectH < height) {
        const nextRow = grid[y + rectH];
        if (x + rectW > nextRow.length) break;
        let canExtend = true;
        for (let k = x; k < x + rectW; k += 1) {
          if (visited[y + rectH][k] || resolveKey(nextRow[k]) !== key) {
            canExtend = false;
            break;
          }
        }
        if (!canExtend) break;
        rectH += 1;
      }

      for (let yy = y; yy < y + rectH; yy += 1) {
        for (let xx = x; xx < x + rectW; xx += 1) {
          visited[yy][xx] = true;
        }
      }

      rects.push({ x, y, width: rectW, height: rectH, key });
    }
  }

  return rects;
}

function parseGridPixels(
  grid: readonly string[],
  palette: Readonly<Record<string, string>>,
): readonly StaticSpritePixel[] {
  return mergeGridRectangles(grid, (ch) =>
    ch === "." ? null : (palette[ch] ?? null),
  ).map(({ x, y, width, height, key }) => ({
    x,
    y,
    width,
    height,
    fill: key,
  }));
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
