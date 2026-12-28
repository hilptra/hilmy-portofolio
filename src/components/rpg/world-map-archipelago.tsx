"use client";

import Image from "next/image";
import { memo, useEffect, useMemo, useRef, type MouseEvent } from "react";
import { getArchipelagoRealmNodes } from "@/data/i18n/rpg-content";
import type { SectionId } from "@/data/navigation";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useFinePointer } from "@/lib/motion/fine-pointer";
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
  currentRealmId?: SectionId | null;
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
          sizes="(max-width: 640px) 100px, 180px"
          className="archipelago-cloud object-contain select-none"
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
          sizes="(max-width: 640px) 56px, 80px"
          className="archipelago-cloud object-contain select-none"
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
  currentRealmId = null,
  visitedSet,
  reducedMotion,
  variant = "modal",
  onSelect,
}: WorldMapArchipelagoProps) {
  const { locale, t } = useTranslations();
  const finePointer = useFinePointer();
  const isHero = variant === "hero";
  const realmNodes = useMemo(
    () => getArchipelagoRealmNodes(locale),
    [locale],
  );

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

    if (reducedMotion || !finePointer) {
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
  }, [finePointer, reducedMotion]);

  function handleIslandMouseMove(event: MouseEvent<HTMLButtonElement>) {
    if (reducedMotion || !finePointer) return;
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
          ? "relative w-full min-h-80 sm:min-h-100 lg:min-h-112.5 xl:min-h-140 2xl:min-h-160 overflow-visible"
          : "relative w-full min-h-85 sm:min-h-105 lg:min-h-120 overflow-hidden rounded-sm border-2 border-outline-variant bg-midnight-navy"
      }
    >
      {/* Modal Radial Sky Backdrop */}
      {!isHero && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            backgroundImage: "var(--world-map-sky-bg)",
          }}
        />
      )}

      {/* Layer 1: Background Voxel Clouds, Seamless Radial Sun & Distant Haze */}
      <div
        ref={cloudsBackRef}
        className="pointer-events-none absolute inset-0 z-0 transition-transform duration-300 ease-out"
        aria-hidden="true"
      >
        {/* Upper-left theme-aware directional glow (closest-side prevents box clipping) */}
        <div
          style={{
            left: "26%",
            top: "24%",
            background: "var(--archipelago-sun-glow)",
          }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[54%] aspect-square rounded-full opacity-70 md:opacity-100"
        />

        {/* Center hub ambient illumination */}
        <div
          style={{
            left: "50%",
            top: "49%",
            background: "var(--archipelago-hub-glow)",
          }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[64%] aspect-square rounded-full"
        />

        {/* Subtle distant atmospheric haze (closest-side fades cleanly to 0% inside bounds) */}
        <div
          style={{
            left: "50%",
            top: "42%",
            background: "var(--archipelago-fog-glow)",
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

      {/* Layer 3: Midground Magical Energy Pathways & Eight Interactive Realm Islands */}
      <div
        ref={realmsMidRef}
        className="pointer-events-none absolute inset-0 z-20 transition-transform duration-220 ease-out"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          data-hero-routes={isHero ? "true" : undefined}
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {ARCHIPELAGO_ROUTES.map(([fromId, toId]) => {
            const from = NODE_COORDS.get(fromId);
            const to = NODE_COORDS.get(toId);
            if (!from || !to) return null;
            const fromVisited = visitedSet.has(fromId);
            const toVisited = visitedSet.has(toId);
            const bothVisited = fromVisited && toVisited;
            const touchesCurrent =
              currentRealmId !== null &&
              (fromId === currentRealmId || toId === currentRealmId);
            const eitherVisited = fromVisited || toVisited || touchesCurrent;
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
                  stroke={
                    touchesCurrent
                      ? "#FFE66D"
                      : bothVisited
                        ? "#38D9C5"
                        : "#68749E"
                  }
                  strokeOpacity={
                    touchesCurrent ? 0.55 : bothVisited ? 0.42 : 0.24
                  }
                  strokeWidth={touchesCurrent ? "0.5" : "0.4"}
                  strokeDasharray="1.4 1.4"
                />
                {eitherVisited && (
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={
                      touchesCurrent
                        ? "#FFE66D"
                        : bothVisited
                          ? "#38D9C5"
                          : "#FFE66D"
                    }
                    strokeOpacity={
                      touchesCurrent ? 0.86 : bothVisited ? 0.72 : 0.34
                    }
                    strokeWidth={
                      touchesCurrent || bothVisited ? "0.55" : "0.4"
                    }
                    strokeDasharray="2.5 5.5"
                    className={reducedMotion ? "" : "animate-voxel-energy"}
                  />
                )}
              </g>
            );
          })}

          {realmNodes.map((node) => {
            const discovered = visitedSet.has(node.sectionId);
            const selected = selectedId === node.sectionId;
            const current = currentRealmId === node.sectionId;
            return (
              <circle
                key={`node-dot-${node.sectionId}`}
                cx={node.x}
                cy={node.y}
                r={selected || current ? 1.05 : discovered ? 0.8 : 0.55}
                fill={
                  selected || current
                    ? "#FFE66D"
                    : discovered
                      ? "#38D9C5"
                      : "#68749E"
                }
                fillOpacity={
                  selected || current ? 0.9 : discovered ? 0.72 : 0.4
                }
              />
            );
          })}
        </svg>

        {realmNodes.map((node, idx) => {
          const isSelected = selectedId === node.sectionId;
          const isCurrentRealm = currentRealmId === node.sectionId;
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

          const isRightEdge = node.x >= 70;
          const isLeftEdge = node.x <= 30;
          const mobileLabelShiftClass = isRightEdge
            ? "-translate-x-3 sm:translate-x-0"
            : isLeftEdge
              ? "translate-x-2 sm:translate-x-0"
              : "";

          return (
            <button
              key={node.sectionId}
              type="button"
              data-cursor="INSPECT"
              onClick={() => onSelect(node.sectionId)}
              onMouseMove={handleIslandMouseMove}
              onMouseLeave={handleIslandMouseLeave}
              aria-pressed={isSelected}
              aria-current={isCurrentRealm ? "location" : undefined}
              aria-label={t.rpg.zoneAria(node.code, node.title, isDiscovered)}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              className={`group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex min-h-11 min-w-11 flex-col items-center justify-center rounded-sm p-1 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
                isSelected || isCurrentRealm ? "z-30" : "z-20"
              }`}
            >
              {/* Hero scroll-driven orbital reorganization wrapper (hero variant only) */}
              <div
                data-hero-orbit-id={isHero ? node.sectionId : undefined}
                className="relative flex flex-col items-center"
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
                        ? "var(--archipelago-island-rim-selected)"
                        : "var(--archipelago-island-rim)",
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
                      isHero
                        ? node.isPrimaryHub
                          ? "xl:w-56 2xl:w-64"
                          : "xl:w-40 2xl:w-45"
                        : ""
                    } ${
                      reducedMotion ? "" : "animate-voxel-float"
                    } ${
                      isSelected
                        ? "island-drop-selected"
                        : isDiscovered
                          ? "island-drop-discovered"
                          : "opacity-90 grayscale-20 group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:opacity-100 group-focus-visible:grayscale-0"
                    }`}
                  >
                    <Image
                      src={node.imageSrc}
                      alt={node.imageAlt}
                      fill
                      priority={isHero && node.isPrimaryHub}
                      fetchPriority={isHero && node.isPrimaryHub ? "high" : undefined}
                      sizes={
                        node.isPrimaryHub
                          ? isHero
                            ? "(max-width: 640px) 110px, (max-width: 1279px) 180px, 260px"
                            : "(max-width: 640px) 110px, 180px"
                          : isHero
                            ? "(max-width: 639px) 80px, (max-width: 1023px) 104px, (max-width: 1279px) 120px, (max-width: 1535px) 160px, 180px"
                            : "(max-width: 639px) 80px, (max-width: 1023px) 104px, 120px"
                      }
                      className="object-contain select-none"
                    />
                  </div>

                  {/* Secondary diffused AO glow + primary dynamic contact shadow */}
                  <span
                    aria-hidden="true"
                    style={{
                      background: isSelected
                        ? "var(--archipelago-ao-glow-selected)"
                        : "var(--archipelago-ao-glow)",
                    }}
                    className="pointer-events-none absolute bottom-0 left-1/2 h-4 w-4/5 -translate-x-1/2 rounded-full opacity-75 transition-transform duration-200 group-hover:scale-105 group-focus-visible:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    style={
                      reducedMotion
                        ? {
                            background: "var(--archipelago-contact-shadow)",
                          }
                        : {
                            animationDuration: `${node.floatDurationMs}ms`,
                            animationDelay: `${node.floatDelayMs}ms`,
                            background: isSelected
                              ? "var(--archipelago-contact-shadow-selected)"
                              : "var(--archipelago-contact-shadow)",
                          }
                    }
                    className={`pointer-events-none absolute bottom-1 left-1/2 h-2.5 w-3/5 -translate-x-1/2 rounded-full transition-opacity duration-200 group-hover:opacity-60 ${
                      reducedMotion ? "opacity-35" : "animate-voxel-shadow"
                    }`}
                  />
                </div>

                {/* Zone & Realm Label */}
                <span
                  className={`-mt-3 sm:-mt-3.5 inline-flex items-center gap-1 rounded-xs border px-1.5 py-0.5 font-label text-[10px] sm:text-[11px] font-semibold leading-none whitespace-nowrap rpg-shadow transition-colors duration-120 ${mobileLabelShiftClass} ${
                    isSelected
                      ? "border-pixel-yellow bg-midnight-navy text-pixel-yellow ring-1 ring-pixel-yellow/60"
                      : isCurrentRealm
                        ? "border-pixel-yellow/80 bg-deep-blue text-warm-cream ring-1 ring-turquoise/60"
                        : isDiscovered
                          ? "border-turquoise bg-deep-blue text-warm-cream group-hover:border-pixel-yellow group-focus-visible:border-pixel-yellow"
                          : "border-outline bg-midnight-navy text-warm-cream/90 group-hover:border-sky-blue group-focus-visible:border-sky-blue"
                  }`}
                >
                  {isSelected && <span aria-hidden="true">★</span>}
                  {!isSelected && isCurrentRealm && (
                    <span
                      aria-hidden="true"
                      className="inline-block size-1.5 rounded-full bg-pixel-yellow"
                    />
                  )}
                  <span>{node.code}</span>
                  <span
                    className={
                      isSelected || isCurrentRealm
                        ? "inline max-w-20 truncate sm:max-w-none"
                        : "inline max-w-17.5 truncate sm:max-w-none"
                    }
                  >
                    {node.title}
                  </span>
                  {isCurrentRealm && !isHero && (
                    <span className="rounded-xs bg-pixel-yellow px-1 py-px text-[8px] font-bold uppercase text-midnight-navy">
                      {t.rpg.currentLocationBadge}
                    </span>
                  )}
                  {isDiscovered && (
                    <span
                      aria-hidden="true"
                      className="inline-block size-1.5 rounded-full bg-meadow-green"
                    />
                  )}
                </span>
              </div>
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
