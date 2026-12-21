"use client";

import { useEffect, useRef, useState } from "react";
import { PixelHeroGuardian } from "@/components/pixel-sprites/pixel-hero-guardian";

/**
 * Contact Portal Guardians (`panther` & `cap`) mounted in the lower-left
 * corner of the warp portal stage with interactive status badge feedback.
 */
export function PortalGuardians() {
  const [label, setLabel] = useState("PORTAL GUARDIANS");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function handleActivate(hero: "panther" | "cap") {
    setLabel(hero === "panther" ? "WAKANDA PORTAL READY" : "SHIELD GUARD ACTIVE");
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setLabel("PORTAL GUARDIANS");
      timerRef.current = null;
    }, 900);
  }

  return (
    <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-end gap-2">
      <PixelHeroGuardian
        hero="panther"
        initialState="special"
        ariaLabel="Black Panther portal guardian — click to dash"
        spriteClassName="w-10 h-10"
        className="focus-visible:ring-lavender"
        onActivate={() => handleActivate("panther")}
      />
      <PixelHeroGuardian
        hero="cap"
        initialState="special"
        ariaLabel="Captain America portal guardian — click to raise shield"
        spriteClassName="w-10 h-10"
        className="focus-visible:ring-sky-blue"
        onActivate={() => handleActivate("cap")}
      />
      <span
        id="portal-easter-egg"
        aria-live="polite"
        className="px-2 py-0.5 rounded-xs bg-midnight-navy/90 border border-lavender font-label text-label-sm text-lavender"
      >
        {label}
      </span>
    </div>
  );
}
