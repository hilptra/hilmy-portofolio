"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";

interface GlobalCloudConfig {
  id: string;
  src: string;
  verticalClass: string;
  sizeClass: string;
  opacityClass: string;
  durationSec: number;
  delaySec: number;
  direction: "right" | "left";
  staticVw: number;
}

const GLOBAL_CLOUDS: readonly GlobalCloudConfig[] = [
  // Top area — slightly larger clouds (within 90-160px desktop, 75-125px tablet, 55-95px mobile)
  {
    id: "gc-top-1",
    src: "/images/voxel-assets/2d-stepped-cloud-wide-twin-tier.png",
    verticalClass: "top-[8%]",
    sizeClass: "w-23 sm:w-30.5 lg:w-39",
    opacityClass: "opacity-28 sm:opacity-32",
    durationSec: 68,
    delaySec: -18,
    direction: "right",
    staticVw: 10,
  },
  {
    id: "gc-top-2",
    src: "/images/voxel-assets/2d-stepped-cloud-twin-dome.png",
    verticalClass: "top-[18%]",
    sizeClass: "w-21 sm:w-28 lg:w-36",
    opacityClass: "opacity-25 sm:opacity-28",
    durationSec: 76,
    delaySec: -42,
    direction: "left",
    staticVw: 66,
  },
  // Middle area — medium clouds
  {
    id: "gc-mid-1",
    src: "/images/voxel-assets/2d-stepped-cloud-drifting-peak.png",
    verticalClass: "hidden sm:block top-[36%]",
    sizeClass: "sm:w-25 lg:w-32",
    opacityClass: "opacity-25",
    durationSec: 58,
    delaySec: -11,
    direction: "right",
    staticVw: 16,
  },
  {
    id: "gc-mid-2",
    src: "/images/voxel-assets/2d-stepped-cloud-wide-twin-tier.png",
    verticalClass: "top-[50%]",
    sizeClass: "w-18.5 sm:w-24 lg:w-30",
    opacityClass: "opacity-22 sm:opacity-26",
    durationSec: 64,
    delaySec: -31,
    direction: "left",
    staticVw: 70,
  },
  {
    id: "gc-mid-3",
    src: "/images/voxel-assets/2d-stepped-cloud-compact-trio.png",
    verticalClass: "hidden lg:block top-[64%]",
    sizeClass: "lg:w-27.5",
    opacityClass: "opacity-22",
    durationSec: 82,
    delaySec: -53,
    direction: "right",
    staticVw: 42,
  },
  // Bottom area — smaller clouds
  {
    id: "gc-bot-1",
    src: "/images/voxel-assets/2d-stepped-cloud-compact-trio.png",
    verticalClass: "bottom-[14%]",
    sizeClass: "w-14.5 sm:w-19.5 lg:w-24",
    opacityClass: "opacity-24 sm:opacity-28",
    durationSec: 52,
    delaySec: -24,
    direction: "left",
    staticVw: 12,
  },
  {
    id: "gc-bot-2",
    src: "/images/voxel-assets/2d-stepped-cloud-drifting-peak.png",
    verticalClass: "hidden sm:block bottom-[7%]",
    sizeClass: "sm:w-20.5 lg:w-26",
    opacityClass: "opacity-22",
    durationSec: 60,
    delaySec: -39,
    direction: "right",
    staticVw: 74,
  },
] as const;

/**
 * Global viewport-fixed decorative layer rendering full horizontal traversal
 * across the viewport (`-100%` to `100vw`) for the 4 transparent 2D voxel clouds.
 * Respects Motion On/Off (`is-paused`) and OS `prefers-reduced-motion`.
 */
export function GlobalVoxelClouds() {
  const globalPaused = useGlobalMotionPaused();
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(MOTION_ALLOWED_QUERY);
    const sync = () => setReducedMotion(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-5 overflow-hidden select-none ${
        globalPaused ? "is-paused" : ""
      }`}
    >
      {GLOBAL_CLOUDS.map((cloud) => (
        <div
          key={cloud.id}
          style={
            reducedMotion
              ? { transform: `translate3d(${cloud.staticVw}vw, 0, 0)` }
              : {
                  animationDuration: `${cloud.durationSec}s`,
                  animationDelay: `${cloud.delaySec}s`,
                }
          }
          className={`absolute left-0 aspect-1376/768 ${cloud.verticalClass} ${cloud.sizeClass} ${cloud.opacityClass} ${
            reducedMotion
              ? ""
              : cloud.direction === "right"
                ? "animate-global-cloud-right"
                : "animate-global-cloud-left"
          }`}
        >
          <Image
            src={cloud.src}
            alt=""
            fill
            unoptimized
            sizes="(max-width: 640px) 96px, (max-width: 1024px) 128px, 160px"
            className="global-voxel-cloud object-contain"
          />
        </div>
      ))}
    </div>
  );
}
