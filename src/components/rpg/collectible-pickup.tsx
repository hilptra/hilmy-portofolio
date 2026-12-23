"use client";

import { useEffect, useRef, useState } from "react";
import { getHiddenCollectibles } from "@/data/i18n/content";
import type { CollectibleId } from "@/data/rpg-exploration";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";
import {
  collectArtifact,
  useExplorationState,
} from "@/lib/rpg/exploration-store";
import { CollectibleIcon } from "./collectible-icon";

interface CollectiblePickupProps {
  id: CollectibleId;
  className?: string;
  tooltipPlacement?: "top" | "bottom";
}

const GLOW_CLASSES: Record<CollectibleId, string> = {
  "arc-reactor":
    "border-turquoise/70 hover:border-turquoise drop-shadow-[0_0_6px_rgba(56,217,197,0.55)]",
  "spider-token":
    "border-coral-red/70 hover:border-coral-red drop-shadow-[0_0_6px_rgba(255,107,107,0.55)]",
  "mjolnir-fragment":
    "border-sky-blue/70 hover:border-sky-blue drop-shadow-[0_0_6px_rgba(116,192,252,0.55)]",
  "infinity-shard":
    "border-lavender/70 hover:border-lavender drop-shadow-[0_0_6px_rgba(177,151,252,0.6)]",
};

/**
 * Interactive Hidden Collectible button backed by the centralized exploration store.
 * Disappears permanently once collected and syncs automatically across browser tabs.
 */
export function CollectiblePickup({
  id,
  className = "",
  tooltipPlacement = "top",
}: CollectiblePickupProps) {
  const snapshot = useExplorationState();
  const globalMotionPaused = useGlobalMotionPaused();
  const { locale, t } = useTranslations();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [bursting, setBursting] = useState(false);
  const burstTimerRef = useRef<number | null>(null);

  const item = getHiddenCollectibles(locale).find((entry) => entry.id === id);
  const isCollected = snapshot.collectedIds.includes(id);
  const motionDisabled = globalMotionPaused || reducedMotion;

  useEffect(() => {
    const mq = window.matchMedia(MOTION_ALLOWED_QUERY);
    const sync = () => setReducedMotion(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, []);

  if (!item || (isCollected && !bursting)) {
    return null;
  }

  function handleCollect() {
    if (isCollected || bursting) return;
    collectArtifact(id);

    if (motionDisabled) {
      return;
    }

    setBursting(true);
    burstTimerRef.current = window.setTimeout(() => {
      setBursting(false);
      burstTimerRef.current = null;
    }, 260);
  }

  return (
    <button
      type="button"
      onClick={handleCollect}
      title={t.rpg.collectArtifactTitle(item.name, item.xpReward)}
      aria-label={t.rpg.collectArtifactAria(item.name, item.xpReward)}
      className={`group relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border bg-midnight-navy/80 p-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
        motionDisabled
          ? "transition-none"
          : "transition-[transform,opacity,border-color] duration-150"
      } ${
        GLOW_CLASSES[id]
      } ${
        bursting
          ? "scale-125 opacity-0 pointer-events-none"
          : motionDisabled
            ? ""
            : "animate-float-slow hover:scale-105"
      } ${className}`}
    >
      <CollectibleIcon id={id} className="size-6" />

      {bursting && !motionDisabled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="size-8 rounded-xs border-2 border-pixel-yellow opacity-80" />
        </span>
      )}

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute whitespace-nowrap rounded-xs border border-pixel-yellow bg-midnight-navy px-2 py-0.5 font-label text-[11px] font-semibold text-pixel-yellow opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 ${
          motionDisabled ? "transition-none" : "transition-opacity duration-120"
        } ${
          tooltipPlacement === "bottom"
            ? "top-full right-0 mt-1.5"
            : "bottom-full left-1/2 -translate-x-1/2 mb-1.5"
        }`}
      >
        {item.name}
      </span>
    </button>
  );
}
