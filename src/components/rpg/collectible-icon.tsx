import type { CollectibleId } from "@/data/rpg-exploration";

interface CollectibleIconProps {
  id: CollectibleId;
  className?: string;
}

/**
 * Shared 16x16 crisp pixel-art SVG icons for Hidden Collectibles,
 * reusable across section pickups and the World Map artifact inventory.
 */
export function CollectibleIcon({
  id,
  className = "size-6",
}: CollectibleIconProps) {
  switch (id) {
    case "arc-reactor":
      return (
        <svg
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          aria-hidden="true"
          className={className}
        >
          {/* Outer steel ring */}
          <rect x="5" y="1" width="6" height="2" fill="#68749E" />
          <rect x="3" y="3" width="2" height="2" fill="#68749E" />
          <rect x="11" y="3" width="2" height="2" fill="#68749E" />
          <rect x="1" y="5" width="2" height="6" fill="#68749E" />
          <rect x="13" y="5" width="2" height="6" fill="#68749E" />
          <rect x="3" y="11" width="2" height="2" fill="#68749E" />
          <rect x="11" y="11" width="2" height="2" fill="#68749E" />
          <rect x="5" y="13" width="6" height="2" fill="#68749E" />
          {/* Cyan energy ring */}
          <rect x="5" y="3" width="6" height="2" fill="#38D9C5" />
          <rect x="3" y="5" width="2" height="6" fill="#38D9C5" />
          <rect x="11" y="5" width="2" height="6" fill="#38D9C5" />
          <rect x="5" y="11" width="6" height="2" fill="#38D9C5" />
          {/* Inner core & glow */}
          <rect x="5" y="5" width="6" height="6" fill="#74C0FC" />
          <rect x="6" y="6" width="4" height="4" fill="#FFF4DC" />
        </svg>
      );

    case "spider-token":
      return (
        <svg
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          aria-hidden="true"
          className={className}
        >
          {/* Token rim */}
          <rect x="4" y="1" width="8" height="2" fill="#FF6B6B" />
          <rect x="2" y="3" width="2" height="10" fill="#FF6B6B" />
          <rect x="12" y="3" width="2" height="10" fill="#FF6B6B" />
          <rect x="4" y="13" width="8" height="2" fill="#FF6B6B" />
          {/* Dark blue medallion background */}
          <rect x="4" y="3" width="8" height="10" fill="#202746" />
          {/* Pixel spider emblem */}
          <rect x="7" y="5" width="2" height="2" fill="#FFF4DC" />
          <rect x="6" y="7" width="4" height="3" fill="#FF6B6B" />
          <rect x="4" y="6" width="2" height="1" fill="#74C0FC" />
          <rect x="10" y="6" width="2" height="1" fill="#74C0FC" />
          <rect x="4" y="8" width="2" height="1" fill="#74C0FC" />
          <rect x="10" y="8" width="2" height="1" fill="#74C0FC" />
          <rect x="5" y="10" width="1" height="2" fill="#74C0FC" />
          <rect x="10" y="10" width="1" height="2" fill="#74C0FC" />
        </svg>
      );

    case "mjolnir-fragment":
      return (
        <svg
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          aria-hidden="true"
          className={className}
        >
          {/* Uru metal hammer shard */}
          <rect x="4" y="2" width="8" height="2" fill="#E6DEC8" />
          <rect x="3" y="4" width="10" height="4" fill="#68749E" />
          <rect x="4" y="8" width="7" height="2" fill="#445273" />
          {/* Lightning fracture */}
          <rect x="8" y="3" width="2" height="2" fill="#74C0FC" />
          <rect x="7" y="5" width="2" height="2" fill="#FFF4DC" />
          <rect x="6" y="7" width="2" height="2" fill="#38D9C5" />
          {/* Handle stub */}
          <rect x="6" y="10" width="3" height="4" fill="#FFB84D" />
          <rect x="7" y="14" width="2" height="1" fill="#FFE66D" />
        </svg>
      );

    case "infinity-shard":
      return (
        <svg
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          aria-hidden="true"
          className={className}
        >
          {/* Cosmic purple crystal */}
          <rect x="7" y="1" width="2" height="2" fill="#FFF4DC" />
          <rect x="6" y="3" width="4" height="2" fill="#F783AC" />
          <rect x="4" y="5" width="8" height="5" fill="#B197FC" />
          <rect x="6" y="6" width="2" height="4" fill="#FFF4DC" />
          <rect x="5" y="10" width="6" height="3" fill="#B197FC" />
          <rect x="7" y="13" width="2" height="2" fill="#F783AC" />
          {/* Orbiting cosmic sparkles */}
          <rect x="2" y="4" width="1" height="1" fill="#FFE66D" />
          <rect x="13" y="9" width="1" height="1" fill="#38D9C5" />
        </svg>
      );
  }
}
