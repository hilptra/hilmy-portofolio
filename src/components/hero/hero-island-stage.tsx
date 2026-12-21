"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PixelHeroGuardian } from "@/components/pixel-sprites/pixel-hero-guardian";
import { SpriteSheetModal } from "@/components/pixel-sprites/sprite-sheet-modal";
import { useHeroMotion } from "./hero-npcs";

/**
 * Interactive Stitch RPG floating island frame ("ZONE 01 // DEVELOPER SANCTUARY")
 * hosting the Stitch isometric voxel island artwork, 3D perspective tilt,
 * pointer parallax, island guardians, motion pause toggle, and Hero Sprites modal.
 */
export function HeroIslandStage() {
  const { motionPaused, toggleMotion } = useHeroMotion();
  const [spritesOpen, setSpritesOpen] = useState(false);

  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const coordsRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const img = imgRef.current;
    const coords = coordsRef.current;
    if (!frame || !img) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const resetTransform = () => {
      frame.style.transform = "";
      img.style.transform = "scale(1) translate(0px, 0px)";
      if (coords) coords.textContent = "X:104 Y:28";
    };

    if (motionPaused || mq.matches) {
      resetTransform();
      return;
    }

    const onMouseMove = (event: MouseEvent) => {
      if (mq.matches) return;
      const rect = frame.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      const rotY = (x * 7).toFixed(2);
      const rotX = (-y * 7).toFixed(2);

      frame.style.transform = `perspective(1100px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      img.style.transform = `scale(1.03) translate(${(-x * 10).toFixed(1)}px, ${(-y * 10).toFixed(1)}px)`;

      if (coords) {
        coords.textContent = `X:${Math.round(104 + x * 24)} Y:${Math.round(28 - y * 24)}`;
      }
    };

    const onMouseLeave = () => {
      resetTransform();
    };

    frame.addEventListener("mousemove", onMouseMove, { passive: true });
    frame.addEventListener("mouseleave", onMouseLeave);
    mq.addEventListener("change", resetTransform);

    return () => {
      frame.removeEventListener("mousemove", onMouseMove);
      frame.removeEventListener("mouseleave", onMouseLeave);
      mq.removeEventListener("change", resetTransform);
      resetTransform();
    };
  }, [motionPaused]);

  return (
    <div
      className={`col-span-12 lg:col-span-6 scene-3d-stage ${
        motionPaused ? "is-paused" : ""
      }`}
      data-r3f-scene="hero-floating-island"
    >
      <div
        ref={frameRef}
        id="hero-island-frame"
        className="scene-3d-card island-base relative rounded bg-dark-teal border-2 border-turquoise rpg-shadow-lg p-gutter-md animate-float-slow"
      >
        <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm mb-gutter-sm border-b border-outline-variant">
          <span className="font-label text-label-sm text-meadow-green">
            ZONE 01 // DEVELOPER SANCTUARY
          </span>
          <span
            ref={coordsRef}
            id="hero-coords"
            className="font-label text-label-sm text-pixel-yellow tabular-nums"
          >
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

          <Image
            ref={imgRef}
            id="hero-parallax-img"
            src="/images/hero-floating-island.png"
            alt="Isometric 3D voxel floating developer island with pixel character at a glowing workstation"
            fill
            priority
            unoptimized
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center transition-transform duration-300 ease-out"
          />

          {/* Island Guardians: Captain America & Black Panther */}
          <PixelHeroGuardian
            hero="cap"
            ariaLabel="Captain America pixel sprite — click for shield pose"
            className="absolute bottom-3 right-14 z-20"
            spriteClassName="w-9 h-9"
          />
          <PixelHeroGuardian
            hero="panther"
            ariaLabel="Black Panther pixel sprite — click for agile dash"
            className="absolute bottom-3 right-3 z-20"
            spriteClassName="w-9 h-9"
          />
        </div>

        <div className="mt-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-sm text-on-surface-variant">
            ACTIVE QUEST: INTERACTIVE WEB WORLDS
          </span>
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <button
              type="button"
              id="open-sprites-btn"
              onClick={() => setSpritesOpen(true)}
              className="inline-flex min-h-8 items-center gap-1.5 px-2.5 py-1 rounded-xs bg-deep-blue border border-pixel-yellow hover:bg-pixel-yellow hover:text-midnight-navy font-label text-label-sm text-pixel-yellow transition-colors duration-120 cursor-pointer"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="3"
                  y="4"
                  width="10"
                  height="8"
                  rx="1"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <rect
                  x="5.5"
                  y="6.5"
                  width="1.5"
                  height="1.5"
                  fill="currentColor"
                />
                <rect
                  x="9"
                  y="6.5"
                  width="1.5"
                  height="1.5"
                  fill="currentColor"
                />
                <path d="M8 2V4" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              <span>Hero Sprites</span>
            </button>

            <button
              type="button"
              aria-pressed={motionPaused}
              onClick={toggleMotion}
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

      <SpriteSheetModal
        open={spritesOpen}
        onClose={() => setSpritesOpen(false)}
      />
    </div>
  );
}
