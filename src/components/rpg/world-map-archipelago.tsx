"use client";

import Image from "next/image";
import { memo, useEffect, useRef, type MouseEvent } from "react";
import type { SectionId } from "@/data/navigation";
import { useTranslations } from "@/lib/i18n/use-translations";
import {
  ARCHIPELAGO_CLOUDS,
  ARCHIPELAGO_PARTICLES,
  ARCHIPELAGO_REALM_NODES,
  ARCHIPELAGO_ROUTES,
  ARCHIPELAGO_SATELLITE_ISLANDS,
  type ArchipelagoCloud,
  type ArchipelagoSatelliteIsland,
} from "@/data/world-map-archipelago";

interface WorldMapArchipelagoProps {
  selectedId: SectionId | null;
  visitedSet: ReadonlySet<SectionId>;
  reducedMotion: boolean;
  variant?: "modal" | "hero";
  onSelect: (sectionId: SectionId) => void;
}

const NODE_COORDS = new Map(
  ARCHIPELAGO_REALM_NODES.map((node) => [node.sectionId, node]),
);

const BACK_CLOUDS = ARCHIPELAGO_CLOUDS.filter((c) => c.depthLayer === "back");
const FRONT_CLOUDS = ARCHIPELAGO_CLOUDS.filter((c) => c.depthLayer === "front");
const BACK_SATELLITES = ARCHIPELAGO_SATELLITE_ISLANDS.filter(
  (s) => s.depthLayer === "back",
);
const FRONT_SATELLITES = ARCHIPELAGO_SATELLITE_ISLANDS.filter(
  (s) => s.depthLayer === "front",
);
const BACK_PARTICLES = ARCHIPELAGO_PARTICLES.filter(
  (p) => p.depthLayer === "back",
);
const FRONT_PARTICLES = ARCHIPELAGO_PARTICLES.filter(
  (p) => p.depthLayer === "front",
);

const LAYER_FACTORS = {
  cloudsBack: -18,
  satellitesBack: -10,
  realmsMid: 7,
  satellitesFront: 15,
  atmosphereFront: 22,
} as const;

function CloudLayerItem({
  cloud,
  reducedMotion,
}: {
  cloud: ArchipelagoCloud;
  reducedMotion: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      style={{ left: `${cloud.x}%`, top: `${cloud.y}%` }}
      className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 aspect-square ${cloud.sizeClass} ${cloud.opacityClass}`}
    >
      <div
        style={
          reducedMotion
            ? undefined
            : {
                animationDuration: `${cloud.driftDurationMs}ms`,
                animationDelay: `${cloud.driftDelayMs}ms`,
                animationDirection: cloud.driftDirection,
              }
        }
        className={`relative h-full w-full ${
          reducedMotion ? "" : "animate-voxel-cloud"
        }`}
      >
        <Image
          src={cloud.imageSrc}
          alt=""
          fill
          unoptimized
          sizes="(max-width: 640px) 100px, 180px"
          className="object-contain select-none"
        />
      </div>
    </div>
  );
}

function SatelliteIslandItem({
  sat,
  reducedMotion,
  heroDepth,
}: {
  sat: ArchipelagoSatelliteIsland;
  reducedMotion: boolean;
  heroDepth?: number;
}) {
  return (
    <div
      aria-hidden="true"
      style={{ left: `${sat.x}%`, top: `${sat.y}%` }}
      className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 aspect-square ${sat.sizeClass} ${sat.opacityClass}`}
    >
      <div
        data-hero-depth={heroDepth}
        className="relative h-full w-full"
      >
      <div
        style={
          reducedMotion
            ? undefined
            : {
                animationDuration: `${sat.floatDurationMs}ms`,
                animationDelay: `${sat.floatDelayMs}ms`,
              }
        }
        className={`relative h-full w-full ${
          reducedMotion ? "" : "animate-voxel-float"
        }`}
      >
        <Image
          src={sat.imageSrc}
          alt=""
          fill
          unoptimized
          sizes="(max-width: 640px) 56px, 80px"
          className="object-contain select-none"
        />
      </div>
      <span
        style={
          reducedMotion
            ? undefined
            : {
                animationDuration: `${sat.floatDurationMs}ms`,
                animationDelay: `${sat.floatDelayMs}ms`,
                background:
                  "radial-gradient(ellipse at center, rgba(13, 16, 36, 0.36) 0%, transparent 72%)",
              }
        }
        className={`pointer-events-none absolute -bottom-1 left-1/2 h-2.5 w-3/4 -translate-x-1/2 rounded-full ${
          reducedMotion ? "opacity-30" : "animate-voxel-shadow"
        }`}
      />
      </div>
    </div>
  );
}

/**
 * Shared 3D Voxel Archipelago canvas for both Hero and World Map Modal:
 * - 5 depth layers with pointer-driven 3D parallax (direct DOM transforms)
 * - Unsynchronized voxel floating physics + dynamic ambient shadows
 * - Interactive 3D hover tilt, elevation/bounce on select, and keyboard/touch parity
 * - Full Motion Off & prefers-reduced-motion support
 */
export const WorldMapArchipelago = memo(function WorldMapArchipelago({
  selectedId,
  visitedSet,
  reducedMotion,
  variant = "modal",
  onSelect,
}: WorldMapArchipelagoProps) {
  const { t } = useTranslations();
  const isHero = variant === "hero";

  const containerRef = useRef<HTMLDivElement>(null);
  const cloudsBackRef = useRef<HTMLDivElement>(null);
  const satellitesBackRef = useRef<HTMLDivElement>(null);
  const realmsMidRef = useRef<HTMLDivElement>(null);
  const satellitesFrontRef = useRef<HTMLDivElement>(null);
  const atmosphereFrontRef = useRef<HTMLDivElement>(null);

  // Multi-layer 3D pointer parallax without React re-renders
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const layers: Array<[HTMLDivElement | null, number]> = [
      [cloudsBackRef.current, LAYER_FACTORS.cloudsBack],
      [satellitesBackRef.current, LAYER_FACTORS.satellitesBack],
      [realmsMidRef.current, LAYER_FACTORS.realmsMid],
      [satellitesFrontRef.current, LAYER_FACTORS.satellitesFront],
      [atmosphereFrontRef.current, LAYER_FACTORS.atmosphereFront],
    ];

    const resetLayers = () => {
      for (const [el] of layers) {
        if (el) el.style.transform = "translate3d(0px, 0px, 0px)";
      }
      const tilted = container.querySelectorAll<HTMLElement>("[data-island-tilt]");
      tilted.forEach((node) => {
        node.style.transform = "";
      });
    };

    if (reducedMotion) {
      resetLayers();
      return;
    }

    const onMouseMove = (event: globalThis.MouseEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      const scale = Math.min(1, Math.max(0.55, rect.width / 560));

      for (const [el, factor] of layers) {
        if (!el) continue;
        const dx = (nx * factor * scale).toFixed(2);
        const dy = (ny * factor * scale).toFixed(2);
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0px)`;
      }
    };

    const onMouseLeave = () => {
      resetLayers();
    };

    container.addEventListener("mousemove", onMouseMove, { passive: true });
    container.addEventListener("mouseleave", onMouseLeave);

    return () => {
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseleave", onMouseLeave);
      resetLayers();
    };
  }, [reducedMotion]);

  function handleIslandMouseMove(event: MouseEvent<HTMLButtonElement>) {
    if (reducedMotion) return;
    const tiltTarget = event.currentTarget.querySelector<HTMLElement>(
      "[data-island-tilt]",
    );
    if (!tiltTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    const rx = (-ny * 10).toFixed(2);
    const ry = (nx * 10).toFixed(2);

    tiltTarget.style.transform = `perspective(640px) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(0, -5px, 0) scale(1.045)`;
  }

  function handleIslandMouseLeave(event: MouseEvent<HTMLButtonElement>) {
    const tiltTarget = event.currentTarget.querySelector<HTMLElement>(
      "[data-island-tilt]",
    );
    if (tiltTarget) {
      tiltTarget.style.transform = "";
    }
  }

  return (
    <div
      ref={containerRef}
      style={{ perspective: "1200px" }}
      className={
        isHero
          ? "relative w-full min-h-80 sm:min-h-100 lg:min-h-112.5 xl:min-h-122.5 overflow-visible"
          : "relative w-full min-h-85 sm:min-h-105 lg:min-h-120 overflow-hidden rounded-sm border-2 border-outline-variant bg-midnight-navy"
      }
    >
      {/* Modal Radial Sky Backdrop */}
      {!isHero && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 48%, rgba(56, 217, 197, 0.14), rgba(23, 27, 53, 0.96) 68%)",
          }}
        />
      )}

      {/* Layer 1: Background Voxel Clouds, Seamless Radial Sun & Distant Haze */}
      <div
        ref={cloudsBackRef}
        className="pointer-events-none absolute inset-0 z-0 transition-transform duration-300 ease-out"
        aria-hidden="true"
      >
        {/* Upper-left warm golden directional sunlight (closest-side prevents box clipping) */}
        <div
          style={{
            left: "26%",
            top: "24%",
            background:
              "radial-gradient(closest-side, rgba(255, 230, 109, 0.13) 0%, rgba(255, 184, 77, 0.04) 55%, transparent 100%)",
          }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[54%] aspect-square rounded-full opacity-70 md:opacity-100"
        />

        {/* Cool center hub ambient illumination */}
        <div
          style={{
            left: "50%",
            top: "49%",
            background:
              "radial-gradient(closest-side, rgba(56, 217, 197, 0.11) 0%, rgba(116, 192, 252, 0.04) 58%, transparent 100%)",
          }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[64%] aspect-square rounded-full"
        />

        {/* Subtle distant atmospheric haze (closest-side fades cleanly to 0% inside bounds) */}
        <div
          style={{
            left: "50%",
            top: "42%",
            background:
              "radial-gradient(closest-side, rgba(116, 192, 252, 0.07) 0%, rgba(177, 151, 252, 0.03) 56%, transparent 100%)",
          }}
          className={`hidden sm:block pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[74%] h-[58%] rounded-full ${
            reducedMotion ? "opacity-55" : "animate-voxel-fog"
          }`}
        />

        {BACK_CLOUDS.map((cloud) => (
          <CloudLayerItem
            key={cloud.id}
            cloud={cloud}
            reducedMotion={reducedMotion}
          />
        ))}

        {BACK_PARTICLES.map((p) => (
          <span
            key={p.id}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              animationDuration: reducedMotion ? undefined : `${p.durationMs}ms`,
              animationDelay: reducedMotion ? undefined : `${p.delayMs}ms`,
            }}
            className={`absolute rounded-xs ${p.sizeClass} ${p.colorClass} ${
              reducedMotion ? "opacity-45" : "animate-voxel-mote"
            }`}
          />
        ))}
      </div>

      {/* Layer 2: Background Satellite Islands */}
      <div
        ref={satellitesBackRef}
        className="pointer-events-none absolute inset-0 z-10 transition-transform duration-260 ease-out"
        aria-hidden="true"
      >
        {BACK_SATELLITES.map((sat, idx) => (
          <SatelliteIslandItem
            key={sat.id}
            sat={sat}
            reducedMotion={reducedMotion}
            heroDepth={isHero ? -28 - (idx % 3) * 10 : undefined}
          />
        ))}
      </div>

      {/* Layer 3: Midground Magical Energy Pathways & Six Interactive Realm Islands */}
      <div
        ref={realmsMidRef}
        className="pointer-events-none absolute inset-0 z-20 transition-transform duration-220 ease-out"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {ARCHIPELAGO_ROUTES.map(([fromId, toId]) => {
            const from = NODE_COORDS.get(fromId);
            const to = NODE_COORDS.get(toId);
            if (!from || !to) return null;
            const fromVisited = visitedSet.has(fromId);
            const toVisited = visitedSet.has(toId);
            const bothVisited = fromVisited && toVisited;
            const eitherVisited = fromVisited || toVisited;
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const dist = Math.hypot(dx, dy);
            const trim = Math.min(dist * 0.28, 10.5);
            const ux = dist > 0 ? dx / dist : 0;
            const uy = dist > 0 ? dy / dist : 0;
            const x1 = from.x + ux * trim;
            const y1 = from.y + uy * trim;
            const x2 = to.x - ux * trim;
            const y2 = to.y - uy * trim;

            return (
              <g key={`${fromId}-${toId}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={bothVisited ? "#38D9C5" : "#68749E"}
                  strokeOpacity={bothVisited ? 0.42 : 0.24}
                  strokeWidth="0.4"
                  strokeDasharray="1.4 1.4"
                />
                {eitherVisited && (
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={bothVisited ? "#38D9C5" : "#FFE66D"}
                    strokeOpacity={bothVisited ? 0.72 : 0.34}
                    strokeWidth={bothVisited ? "0.55" : "0.4"}
                    strokeDasharray="2.5 5.5"
                    className={reducedMotion ? "" : "animate-voxel-energy"}
                  />
                )}
              </g>
            );
          })}

          {ARCHIPELAGO_REALM_NODES.map((node) => {
            const discovered = visitedSet.has(node.sectionId);
            const selected = selectedId === node.sectionId;
            return (
              <circle
                key={`node-dot-${node.sectionId}`}
                cx={node.x}
                cy={node.y}
                r={selected ? 1.05 : discovered ? 0.8 : 0.55}
                fill={selected ? "#FFE66D" : discovered ? "#38D9C5" : "#68749E"}
                fillOpacity={selected ? 0.9 : discovered ? 0.72 : 0.4}
              />
            );
          })}
        </svg>

        {ARCHIPELAGO_REALM_NODES.map((node, idx) => {
          const isSelected = selectedId === node.sectionId;
          const isDiscovered = visitedSet.has(node.sectionId);
          const heroDepth = isHero
            ? node.sectionId === "home"
              ? -8
              : -16 - (idx % 3) * 10
            : undefined;
          const heroScale = isHero
            ? node.sectionId === "home"
              ? 0.99
              : 0.95
            : undefined;

          return (
            <button
              key={node.sectionId}
              type="button"
              onClick={() => onSelect(node.sectionId)}
              onMouseMove={handleIslandMouseMove}
              onMouseLeave={handleIslandMouseLeave}
              aria-pressed={isSelected}
              aria-label={t.rpg.zoneAria(node.code, node.title, isDiscovered)}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              className={`group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex min-h-11 min-w-11 flex-col items-center justify-center rounded-sm p-1 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
                isSelected ? "z-30" : "z-20"
              }`}
            >
              {/* Selection elevation & bounce wrapper */}
              <div
                data-hero-depth={heroDepth}
                data-hero-scale={heroScale}
                className={`relative flex flex-col items-center ${
                  isSelected && !reducedMotion ? "animate-voxel-select" : ""
                }`}
              >
                {/* Interactive 3D hover/focus tilt wrapper with per-island perspective */}
                <div
                  data-island-tilt
                  style={{
                    perspective: "640px",
                    transformStyle: "preserve-3d",
                  }}
                  className={`relative transition-transform duration-200 ease-out group-focus-visible:-translate-y-1 group-focus-visible:scale-[1.04] ${
                    isSelected ? "-translate-y-0.5 scale-[1.03]" : ""
                  }`}
                >
                  {/* Hover / focus / selected local rim & warm-cool illumination (closest-side) */}
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundImage: isSelected
                        ? "radial-gradient(closest-side, rgba(255, 230, 109, 0.3) 0%, rgba(56, 217, 197, 0.12) 56%, transparent 100%)"
                        : "radial-gradient(closest-side, rgba(255, 230, 109, 0.22) 0%, rgba(116, 192, 252, 0.1) 56%, transparent 100%)",
                    }}
                    className={`pointer-events-none absolute inset-1 rounded-full transition-opacity duration-200 ${
                      isSelected
                        ? "opacity-90"
                        : isDiscovered
                          ? "opacity-30 group-hover:opacity-85 group-focus-visible:opacity-85"
                          : "opacity-10 group-hover:opacity-65 group-focus-visible:opacity-65"
                    }`}
                  />

                  {/* Floating island physics wrapper */}
                  <div
                    style={
                      reducedMotion
                        ? undefined
                        : {
                            animationDuration: `${node.floatDurationMs}ms`,
                            animationDelay: `${node.floatDelayMs}ms`,
                          }
                    }
                    className={`relative aspect-square ${node.sizeClass} ${
                      reducedMotion ? "" : "animate-voxel-float"
                    } ${
                      isSelected
                        ? "drop-shadow-[0_0_14px_rgba(255,230,109,0.72)]"
                        : isDiscovered
                          ? "drop-shadow-[0_0_8px_rgba(56,217,197,0.38)] group-hover:drop-shadow-[0_0_14px_rgba(255,230,109,0.6)] group-focus-visible:drop-shadow-[0_0_14px_rgba(255,230,109,0.6)]"
                          : "opacity-90 grayscale-20 group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:opacity-100 group-focus-visible:grayscale-0"
                    }`}
                  >
                    <Image
                      src={node.imageSrc}
                      alt={node.imageAlt}
                      fill
                      priority={isHero && node.isPrimaryHub}
                      unoptimized
                      sizes="(max-width: 640px) 110px, 180px"
                      className="object-contain select-none"
                    />
                  </div>

                  {/* Secondary diffused AO glow + primary dynamic contact shadow */}
                  <span
                    aria-hidden="true"
                    style={{
                      background: isSelected
                        ? "radial-gradient(ellipse at center, rgba(255, 230, 109, 0.22) 0%, rgba(56, 217, 197, 0.08) 54%, transparent 76%)"
                        : "radial-gradient(ellipse at center, rgba(56, 217, 197, 0.14) 0%, rgba(13, 16, 36, 0.22) 54%, transparent 76%)",
                    }}
                    className="pointer-events-none absolute bottom-0 left-1/2 h-4 w-4/5 -translate-x-1/2 rounded-full opacity-75 transition-transform duration-200 group-hover:scale-105 group-focus-visible:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    style={
                      reducedMotion
                        ? {
                            background:
                              "radial-gradient(ellipse at center, rgba(13, 16, 36, 0.44) 0%, rgba(56, 217, 197, 0.08) 50%, transparent 74%)",
                          }
                        : {
                            animationDuration: `${node.floatDurationMs}ms`,
                            animationDelay: `${node.floatDelayMs}ms`,
                            background: isSelected
                              ? "radial-gradient(ellipse at center, rgba(13, 16, 36, 0.48) 0%, rgba(255, 230, 109, 0.18) 50%, transparent 74%)"
                              : "radial-gradient(ellipse at center, rgba(13, 16, 36, 0.44) 0%, rgba(56, 217, 197, 0.1) 50%, transparent 74%)",
                          }
                    }
                    className={`pointer-events-none absolute bottom-1 left-1/2 h-2.5 w-3/5 -translate-x-1/2 rounded-full transition-opacity duration-200 group-hover:opacity-60 ${
                      reducedMotion ? "opacity-35" : "animate-voxel-shadow"
                    }`}
                  />
                </div>

                {/* Zone & Realm Label */}
                <span
                  className={`-mt-3 sm:-mt-3.5 inline-flex items-center gap-1 rounded-xs border px-1.5 py-0.5 font-label text-[10px] sm:text-[11px] font-semibold leading-none whitespace-nowrap rpg-shadow transition-colors duration-120 ${
                    isSelected
                      ? "border-pixel-yellow bg-midnight-navy text-pixel-yellow"
                      : isDiscovered
                        ? "border-turquoise bg-deep-blue text-warm-cream group-hover:border-pixel-yellow group-focus-visible:border-pixel-yellow"
                        : "border-outline bg-midnight-navy text-warm-cream/90 group-hover:border-sky-blue group-focus-visible:border-sky-blue"
                  }`}
                >
                  <span>{node.code}</span>
                  <span
                    className={
                      isSelected
                        ? "inline"
                        : "inline max-w-20.5 truncate sm:max-w-none"
                    }
                  >
                    {node.title}
                  </span>
                  {isDiscovered && (
                    <span
                      aria-hidden="true"
                      className="inline-block size-1.5 rounded-full bg-meadow-green"
                    />
                  )}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Layer 4: Foreground Satellite Islands */}
      <div
        ref={satellitesFrontRef}
        className="pointer-events-none absolute inset-0 z-30 transition-transform duration-180 ease-out"
        aria-hidden="true"
      >
        {FRONT_SATELLITES.map((sat, idx) => (
          <SatelliteIslandItem
            key={sat.id}
            sat={sat}
            reducedMotion={reducedMotion}
            heroDepth={isHero ? -36 - (idx % 2) * 12 : undefined}
          />
        ))}
      </div>

      {/* Layer 5: Foreground Clouds & Floating Magical Dust */}
      <div
        ref={atmosphereFrontRef}
        className="pointer-events-none absolute inset-0 z-40 transition-transform duration-150 ease-out"
        aria-hidden="true"
      >
        {FRONT_CLOUDS.map((cloud) => (
          <CloudLayerItem
            key={cloud.id}
            cloud={cloud}
            reducedMotion={reducedMotion}
          />
        ))}

        {FRONT_PARTICLES.map((p) => (
          <span
            key={p.id}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              animationDuration: reducedMotion ? undefined : `${p.durationMs}ms`,
              animationDelay: reducedMotion ? undefined : `${p.delayMs}ms`,
            }}
            className={`absolute rounded-xs ${p.sizeClass} ${p.colorClass} ${
              reducedMotion ? "opacity-55" : "animate-voxel-mote"
            }`}
          />
        ))}
      </div>
    </div>
  );
});
