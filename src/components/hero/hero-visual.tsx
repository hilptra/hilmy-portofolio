"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";
import { SceneBoundary } from "./scene-boundary";
import { useSceneProfile } from "./scene/use-scene-profile";
import { SculpturePoster } from "./sculpture-poster";

// Three.js and R3F are split into their own chunk and only fetched when the
// device reports WebGL support.
const HeroScene = dynamic(() => import("./scene/hero-scene"), { ssr: false });

interface HeroVisualProps {
  className?: string;
  paused?: boolean;
}

export function HeroVisual({ className, paused = false }: HeroVisualProps) {
  const profile = useSceneProfile();
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollProgress = useRef(0);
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

  useGSAP(
    () => {
      if (profile === "unsupported" || profile === "still") {
        scrollProgress.current = 0;
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(MOTION_ALLOWED_QUERY, () => {
        const triggerElement =
          containerRef.current?.closest("section") ??
          document.getElementById("home");
        if (!triggerElement) return;

        const trigger = ScrollTrigger.create({
          trigger: triggerElement,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            scrollProgress.current = self.progress;
          },
        });

        return () => {
          trigger.kill();
          scrollProgress.current = 0;
        };
      });
    },
    { dependencies: [profile], revertOnUpdate: true },
  );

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
              active={inView && !paused}
              scrollProgress={scrollProgress}
              onReady={() => setReady(true)}
            />
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}
