"use client";

import { useEffect, useRef, useState } from "react";
import type { HeroSpriteKey, HeroSpriteState } from "./hero-sprites";
import { PixelSprite } from "./pixel-sprite";

interface PixelHeroGuardianProps {
  hero: HeroSpriteKey;
  initialState?: HeroSpriteState;
  ariaLabel: string;
  className?: string;
  spriteClassName?: string;
  onActivate?: (hero: HeroSpriteKey) => void;
}

/**
 * Interactive static/companion pixel hero button (`[data-pixel-hero]`).
 * Clicking switches the sprite into its `special` pose for 900ms.
 */
export function PixelHeroGuardian({
  hero,
  initialState = "idle",
  ariaLabel,
  className,
  spriteClassName = "w-9 h-9",
  onActivate,
}: PixelHeroGuardianProps) {
  const [state, setState] = useState<HeroSpriteState>(initialState);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function handleClick() {
    setState("special");
    onActivate?.(hero);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setState(initialState);
      timerRef.current = null;
    }, 900);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center p-1.5 -m-1.5 cursor-pointer transition-[filter,transform] duration-150 hover:drop-shadow-[0_0_8px_rgba(56,217,197,0.75)] focus-visible:drop-shadow-[0_0_8px_rgba(56,217,197,0.75)] active:scale-95 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
        className ?? ""
      }`}
    >
      <PixelSprite
        hero={hero}
        state={state}
        frame={state === "special" ? 1 : 0}
        className={spriteClassName}
      />
    </button>
  );
}
