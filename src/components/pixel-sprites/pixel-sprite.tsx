import {
  getSpritePixels,
  type HeroSpriteKey,
  type HeroSpriteState,
} from "./hero-sprites";

interface PixelSpriteProps {
  hero: HeroSpriteKey;
  state?: HeroSpriteState;
  frame?: number;
  className?: string;
}

/**
 * Renders a crisp 16x16 pixel-art SVG sprite from the Stitch HERO_SPRITES engine.
 */
export function PixelSprite({
  hero,
  state = "idle",
  frame = 0,
  className,
}: PixelSpriteProps) {
  const pixels = getSpritePixels(hero, state, frame);

  return (
    <span className={`pixel-sprite ${className ?? ""}`}>
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className="w-full h-full"
        aria-hidden="true"
      >
        {pixels.map((pixel) => (
          <rect
            key={`${pixel.x}-${pixel.y}`}
            x={pixel.x}
            y={pixel.y}
            width={1}
            height={1}
            fill={pixel.fill}
          />
        ))}
      </svg>
    </span>
  );
}
