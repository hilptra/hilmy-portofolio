"use client";

import { useState } from "react";
import { HeroVisual } from "./hero-visual";

/**
 * Interactive Stitch RPG floating island frame ("ZONE 01 // DEVELOPER SANCTUARY")
 * hosting the lazy-loaded R3F 3D scene and a motion pause toggle.
 */
export function HeroIslandStage() {
  const [motionPaused, setMotionPaused] = useState(false);

  return (
    <div
      className={`col-span-12 lg:col-span-6 scene-3d-stage ${
        motionPaused ? "is-paused" : ""
      }`}
      data-r3f-scene="hero-floating-island"
    >
      <div
        id="hero-island-frame"
        className="scene-3d-card island-base relative rounded bg-dark-teal border-2 border-turquoise rpg-shadow-lg p-gutter-md animate-float-slow"
      >
        <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm mb-gutter-sm border-b border-outline-variant">
          <span className="font-label text-label-sm text-meadow-green">
            ZONE 01 // DEVELOPER SANCTUARY
          </span>
          <span className="font-label text-label-sm text-pixel-yellow tabular-nums">
            X:104 Y:28
          </span>
        </div>

        <div className="relative h-[280px] sm:h-[340px] lg:h-[380px] overflow-hidden rounded-sm border-2 border-sky-blue/60 bg-midnight-navy">
          {/* Ambient Pixel Stars & Layered Clouds/Particles */}
          <div
            className="pointer-events-none absolute inset-0 z-10"
            aria-hidden="true"
          >
            <span className="absolute top-6 left-1/4 w-1.5 h-1.5 bg-warm-cream animate-star-twinkle" />
            <span className="absolute top-12 right-1/3 w-1.5 h-1.5 bg-sky-blue animate-star-twinkle" />
            <span className="absolute bottom-14 right-8 w-1.5 h-1.5 bg-pixel-yellow animate-star-twinkle" />
            <span className="absolute bottom-10 left-1/3 w-1.5 h-1.5 bg-candy-pink animate-star-twinkle" />
          </div>
          <div
            className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-1 animate-drift-cloud"
            aria-hidden="true"
          >
            <span className="w-8 h-2.5 rounded-xs bg-warm-cream/30" />
            <span className="w-4 h-2 rounded-xs bg-candy-pink/35 -ml-2 mt-1" />
          </div>
          <div
            className="pointer-events-none absolute top-5 right-5 z-10 flex flex-col gap-2 items-end animate-particle-bob"
            aria-hidden="true"
          >
            <span className="w-2.5 h-2.5 rounded-xs bg-pixel-yellow" />
            <span className="w-2 h-2 rounded-xs bg-turquoise mr-3" />
          </div>
          <div
            className="pointer-events-none absolute bottom-4 left-5 z-10 animate-particle-bob"
            aria-hidden="true"
          >
            <span className="w-2.5 h-2.5 rounded-xs bg-meadow-green block" />
          </div>

          <HeroVisual
            className="relative h-full w-full"
            paused={motionPaused}
          />
        </div>

        <div className="mt-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-sm text-on-surface-variant">
            ACTIVE QUEST: INTERACTIVE WEB WORLDS
          </span>
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <button
              type="button"
              aria-pressed={motionPaused}
              onClick={() => setMotionPaused((prev) => !prev)}
              className="inline-flex min-h-8 items-center gap-1.5 px-2.5 py-1 rounded-xs bg-deep-blue border border-turquoise hover:border-pixel-yellow font-label text-label-sm text-turquoise transition-colors duration-120 cursor-pointer"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                {motionPaused ? (
                  <path d="M5 3.5L12.5 8L5 12.5V3.5Z" fill="currentColor" />
                ) : (
                  <path
                    d="M4.5 3.5H7V12.5H4.5V3.5ZM9 3.5H11.5V12.5H9V3.5Z"
                    fill="currentColor"
                  />
                )}
              </svg>
              <span>{motionPaused ? "Motion: Off" : "Motion: On"}</span>
            </button>
            <span className="inline-flex min-h-8 items-center gap-1.5 px-2.5 py-1 rounded-xs bg-deep-blue border border-lavender font-label text-label-sm text-lavender">
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 1.5L13.5 4.7V11.3L8 14.5L2.5 11.3V4.7L8 1.5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M8 8V14.5M8 8L13.5 4.7M8 8L2.5 4.7"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
              <span>R3F READY</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
