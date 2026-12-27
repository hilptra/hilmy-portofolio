import { memo } from "react";
import {
  getSpriteYShift,
  getStaticSpritePixels,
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
 * Memoized and backed by cached static pixel coordinates + a single <g>
 * transform so frame/state changes avoid recreating ~120 SVG <rect> nodes.
 */
export const PixelSprite = memo(function PixelSprite({
  hero,
  state = "idle",
  frame = 0,
  className,
}: PixelSpriteProps) {
  const pixels = getStaticSpritePixels(hero, state === "special");
  const yShift = getSpriteYShift(state, frame);
  const transform = yShift !== 0 ? `translate(0 ${yShift})` : undefined;

  return (
    <span className={`pixel-sprite ${className ?? ""}`}>
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className="w-full h-full"
        aria-hidden="true"
      >
        <g transform={transform}>
          {pixels.map((pixel) => (
            <rect
              key={`${pixel.x}-${pixel.y}-${pixel.width}-${pixel.height}`}
              x={pixel.x}
              y={pixel.y}
              width={pixel.width}
              height={pixel.height}
              fill={pixel.fill}
            />
          ))}
        </g>
      </svg>
    </span>
  );
});
