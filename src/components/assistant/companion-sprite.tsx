import { memo } from "react";
import {
  mergeGridRectangles,
  type MergedGridRect,
} from "@/components/pixel-sprites/hero-sprites";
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

const STATIC_PIXELS: readonly (MergedGridRect & { readonly id: string })[] =
  mergeGridRectangles(COMPANION_GRID, (ch) => (ch === "." ? null : ch)).map(
    (rect) => ({
      ...rect,
      id: `${rect.x}-${rect.y}-${rect.width}-${rect.height}`,
    }),
  );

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
            key={pixel.id}
            x={pixel.x}
            y={pixel.y}
            width={pixel.width}
            height={pixel.height}
            fill={palette[pixel.key] ?? "#FFE66D"}
          />
        ))}
      </svg>
    </span>
  );
});
