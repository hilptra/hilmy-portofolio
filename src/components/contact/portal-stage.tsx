"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { CollectiblePickup } from "@/components/rpg/collectible-pickup";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";

interface PortalStageProps {
  children?: ReactNode;
}

/**
 * Contact Portal stage (`#portal-stage`) rendering the Stitch pixel-art
 * floating portal island (`contact-portal-island.png`), layered CSS warp
 * rings, soft inner glow, pixel particles, and pointer proximity parallax.
 */
export function PortalStage({ children }: PortalStageProps) {
  const motionPaused = useGlobalMotionPaused();
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    const img = imgRef.current;
    if (!el || !img) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const resetTransform = () => {
      img.style.transform = "scale(1) translate(0px, 0px)";
    };

    if (motionPaused || mq.matches) {
      resetTransform();
      return;
    }

    const onMouseMove = (event: MouseEvent) => {
      if (mq.matches) return;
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
    mq.addEventListener("change", resetTransform);

    return () => {
      el.removeEventListener("mousemove", onMouseMove);
      el.removeEventListener("mouseleave", onMouseLeave);
      mq.removeEventListener("change", resetTransform);
      resetTransform();
    };
  }, [motionPaused]);

  return (
    <div
      ref={stageRef}
      id="portal-stage"
      className="relative col-span-12 lg:col-span-5 bg-midnight-navy border-b-2 lg:border-b-0 lg:border-r-2 border-turquoise/50 overflow-hidden min-h-[280px] sm:min-h-[320px] flex items-center justify-center"
    >
      {/* Primary Stitch Pixel-Art Portal Artwork */}
      <Image
        ref={imgRef}
        id="portal-img"
        src="/images/contact-portal-island.png"
        alt="Glowing pixel-art warp portal on a floating stone island"
        fill
        unoptimized
        sizes="(max-width: 1024px) 100vw, 42vw"
        className="object-cover object-center transition-transform duration-300 ease-out"
      />

      {/* Subtle Energy Glow & Supporting Stitch CSS Warp Rings aligned to portal core */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[39%] left-[48%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
      >
        <div
          className="absolute w-36 h-36 rounded-full opacity-30"
          style={{
            background:
              "radial-gradient(circle, rgba(56, 217, 197, 0.32) 0%, rgba(102, 120, 255, 0.14) 50%, transparent 75%)",
          }}
        />
        <div className="w-28 h-28 rounded-full border border-dashed border-turquoise/20 animate-portal-spin" />
        <div className="absolute w-20 h-20 rounded-full border border-candy-pink/15 animate-portal-pulse" />
      </div>

      {/* Orbiting Pixel Particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 w-2.5 h-2.5 rounded-xs bg-meadow-green animate-particle-bob"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 right-5 w-2.5 h-2.5 rounded-xs bg-pixel-yellow animate-particle-bob"
      />

      <div className="absolute top-3 right-3 z-20">
        <CollectiblePickup id="infinity-shard" tooltipPlacement="bottom" />
      </div>

      {children}
    </div>
  );
}
