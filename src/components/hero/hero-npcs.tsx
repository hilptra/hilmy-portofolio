"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { LivingNpc } from "@/components/pixel-sprites/living-npc";
import {
  toggleGlobalMotion,
  useGlobalMotionPaused,
} from "@/lib/motion/global-motion";

interface HeroMotionContextValue {
  motionPaused: boolean;
  toggleMotion: () => void;
}

const HeroMotionContext = createContext<HeroMotionContextValue>({
  motionPaused: false,
  toggleMotion: () => {},
});

export function HeroMotionProvider({ children }: { children: ReactNode }) {
  const motionPaused = useGlobalMotionPaused();
  const value = useMemo(
    () => ({
      motionPaused,
      toggleMotion: toggleGlobalMotion,
    }),
    [motionPaused],
  );

  return (
    <HeroMotionContext.Provider value={value}>
      {children}
    </HeroMotionContext.Provider>
  );
}

export function useHeroMotion() {
  return useContext(HeroMotionContext);
}

export function HeroThorBadge() {
  const { motionPaused } = useHeroMotion();

  return (
    <LivingNpc
      id="npc-thor-badge"
      hero="thor"
      initialState="walk"
      startX={12}
      dir={1}
      speed={36}
      frameMs={240}
      actionDelay={4800}
      specialDuration={900}
      hoverText="WORTHY!"
      specialText="THUNDER!"
      particleColors={["#74C0FC", "#FFE66D", "#FFF4DC"]}
      particleCount={6}
      particleSpreadY={-24}
      motionPaused={motionPaused}
      ariaLabel="Thor walking on Available for Collaboration badge — click to summon lightning"
      bubbleClassName="border-sky-blue text-sky-blue"
      spriteClassName="w-8 h-8"
      className="-top-8 left-0 z-20 p-1.5 -m-1.5"
    />
  );
}
