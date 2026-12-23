import { memo } from "react";
import type { PortfolioTheme } from "@/lib/theme/theme-store";

interface CompanionSpriteProps {
  theme: PortfolioTheme;
  className?: string;
}

const DARK_PALETTE: Readonly<Record<string, string>> = {
  K: "#3B4A78", // crisp medium-indigo outline
  C: "#FFE66D", // bright pixel-yellow crystal antenna
  H: "#FFF4DC", // bright warm-cream hood / chassis
  T: "#B197FC", // bright lavender trim / cape
  V: "#1E2749", // contrasting visor for glowing eyes
  E: "#38D9C5", // bright turquoise eyes
  B: "#74C0FC", // bright sky-blue robe / body
  G: "#FFE66D", // bright pixel-yellow chest rune gem
};

const PINK_PALETTE: Readonly<Record<string, string>> = {
  K: "#72549E", // soft deep-lavender outline
  C: "#FFE66D", // bright pixel-yellow crystal
  H: "#FFF9F0", // bright warm-cream hood / chassis
  T: "#F48FBD", // bright cherry-blossom trim / cape
  V: "#593D7A", // plum-lavender visor
  E: "#38D9C5", // bright turquoise eyes
  B: "#FFD6E8", // bright soft-pink robe / body
  G: "#FFE66D", // bright pixel-yellow chest rune gem
};

// Original 16x16 Arcane Owl / Robo-Mage Companion sprite (distinct from all superhero sprites)
const COMPANION_GRID: readonly string[] = [
  ".......KK.......",
  "......KCCK......",
  ".......KK.......",
  "....KKKKKKKK....",
  "...KHHHHHHHHK...",
  "..KHTTTTTTTTHK..",
  "..KHVVVVVVVVHK..",
  "..KHVEEVVEEVHK..",
  "..KHVVVVVVVVHK..",
  "...KHHHHHHHHK...",
  "..KTTBBBBBBTTK..",
  ".KT.KBBGGBBK.TK.",
  ".K..KBBBBBBK..K.",
  "....KTTBBTTK....",
  ".....KK..KK.....",
  "................",
];

interface PixelRect {
  readonly x: number;
  readonly y: number;
  readonly key: string;
}

const STATIC_PIXELS: readonly (PixelRect & { readonly token: string })[] = (() => {
  const list: (PixelRect & { readonly token: string })[] = [];
  for (let y = 0; y < COMPANION_GRID.length; y += 1) {
    const row = COMPANION_GRID[y];
    for (let x = 0; x < row.length; x += 1) {
      const ch = row[x];
      if (ch !== ".") {
        list.push({ x, y, token: ch, key: `${x}-${y}` });
      }
    }
  }
  return list;
})();

/**
 * Original 16x16 pixel-art RPG Companion ("Pixel Guide") SVG sprite.
 * Theme-aware for Midnight Fantasy (dark) and Pastel Candy Fantasy (pink).
 */
export const CompanionSprite = memo(function CompanionSprite({
  theme,
  className = "w-12 h-12",
}: CompanionSpriteProps) {
  const palette = theme === "pink" ? PINK_PALETTE : DARK_PALETTE;

  return (
    <span className={`inline-block select-none ${className}`}>
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className="w-full h-full"
        aria-hidden="true"
      >
        {STATIC_PIXELS.map((pixel) => (
          <rect
            key={pixel.key}
            x={pixel.x}
            y={pixel.y}
            width={1}
            height={1}
            fill={palette[pixel.token] ?? "#FFE66D"}
          />
        ))}
      </svg>
    </span>
  );
});
