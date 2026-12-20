"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { SceneBoundary } from "./scene-boundary";
import { useSceneProfile } from "./scene/use-scene-profile";
import { SculpturePoster } from "./sculpture-poster";

// Three.js and R3F are split into their own chunk and only fetched when the
// device reports WebGL support.
const HeroScene = dynamic(() => import("./scene/hero-scene"), { ssr: false });

interface HeroVisualProps {
  className?: string;
}

export function HeroVisual({ className }: HeroVisualProps) {
  const profile = useSceneProfile();
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none ${className ?? ""}`}
    >
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      >
        <SculpturePoster />
      </div>
      {profile !== "unsupported" && (
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        >
          <SceneBoundary>
            <HeroScene
              profile={profile}
              active={inView}
              onReady={() => setReady(true)}
            />
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}
