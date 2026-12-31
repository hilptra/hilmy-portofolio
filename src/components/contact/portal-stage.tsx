"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { CollectiblePickup } from "@/components/rpg/collectible-pickup";
import { useFinePointer } from "@/lib/motion/fine-pointer";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { useRpgReducedMotion } from "@/lib/rpg/reduced-motion";

interface PortalStageProps {
  children?: ReactNode;
  charged?: boolean;
}

/**
 * Contact Portal stage (`#portal-stage`) rendering the Stitch pixel-art
 * floating portal island (`contact-portal-island.png`), layered CSS warp
 * rings, soft inner glow, pixel particles, and pointer proximity parallax.
 */
export function PortalStage({ children, charged = false }: PortalStageProps) {
  const motionPaused = useGlobalMotionPaused();
  const reducedMotion = useRpgReducedMotion();
  const finePointer = useFinePointer();
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const isCharged = charged && !motionPaused && !reducedMotion;

  useEffect(() => {
    const el = stageRef.current;
    const img = imgRef.current;
    if (!el || !img) return;

    const resetTransform = () => {
      img.style.transform = "scale(1) translate(0px, 0px)";
    };

    if (motionPaused || reducedMotion || !finePointer) {
      resetTransform();
      return;
    }

    const onMouseMove = (event: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      img.style.transform = `scale(1.04) translate(${(-x * 8).toFixed(1)}px, ${(-y * 8).toFixed(1)}px)`;
    };

    const onMouseLeave = () => {
      resetTransform();
    };

    el.addEventListener("mousemove", onMouseMove, { passive: true });
    el.addEventListener("mouseleave", onMouseLeave);

    return () => {
      el.removeEventListener("mousemove", onMouseMove);
      el.removeEventListener("mouseleave", onMouseLeave);
      resetTransform();
    };
  }, [finePointer, motionPaused, reducedMotion]);

  return (
    <div
      ref={stageRef}
      id="portal-stage"
      data-portal-charged={isCharged ? "true" : "false"}
      className="relative col-span-12 lg:col-span-5 bg-midnight-navy border-b-2 lg:border-b-0 lg:border-r-2 border-turquoise/50 overflow-hidden min-h-70 sm:min-h-80 flex items-center justify-center"
    >
      {/* Primary Stitch Pixel-Art Portal Artwork */}
      <Image
        ref={imgRef}
        id="portal-img"
        src="/images/contact-portal-island.png"
        alt="Glowing pixel-art warp portal on a floating stone island"
        fill
        sizes="(max-width: 1024px) 100vw, 42vw"
        className="object-cover object-center transition-transform duration-300 ease-out"
      />

      {/* Subtle Energy Glow & Supporting Stitch CSS Warp Rings aligned to portal core */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[39%] left-[48%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
      >
        <div
          className="portal-charge-glow absolute w-36 h-36 rounded-full opacity-30"
          style={{
            background:
              "radial-gradient(circle, rgba(56, 217, 197, 0.32) 0%, rgba(102, 120, 255, 0.14) 50%, transparent 75%)",
          }}
        />
        <div className="portal-charge-ring-outer w-28 h-28 rounded-full border border-dashed border-turquoise/20 animate-portal-spin" />
        <div className="portal-charge-ring-inner absolute w-20 h-20 rounded-full border border-candy-pink/15 animate-portal-pulse" />
      </div>

      {/* Orbiting Pixel Particles */}
      <div
        aria-hidden="true"
        className="portal-charge-particle pointer-events-none absolute top-4 left-4 w-2.5 h-2.5 rounded-xs bg-meadow-green animate-particle-bob"
      />
      <div
        aria-hidden="true"
        className="portal-charge-particle pointer-events-none absolute bottom-5 right-5 w-2.5 h-2.5 rounded-xs bg-pixel-yellow animate-particle-bob"
      />

      <div className="absolute top-3 right-3 z-20">
        <CollectiblePickup id="infinity-shard" tooltipPlacement="bottom" />
      </div>

      {children}
    </div>
  );
}
