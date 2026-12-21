"use client";

import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { LivingNpc } from "@/components/pixel-sprites/living-npc";
import {
  isGlobalMotionPaused,
  toggleGlobalMotion,
  useGlobalMotionPaused,
} from "@/lib/motion/global-motion";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";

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
      maxXOverride={192}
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

export function HeroGroundStage() {
  const { motionPaused } = useHeroMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [spideyBubble, setSpideyBubble] = useState<{
    text: string;
    key: number;
  } | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_ALLOWED_QUERY, () => {
        const trigger = ScrollTrigger.create({
          trigger: "#about",
          start: "top 80%",
          once: true,
          onEnter: () => {
            if (isGlobalMotionPaused()) return;
            setSpideyBubble((prev) => ({
              text: "LORE TIME!",
              key: (prev?.key ?? 0) + 1,
            }));
          },
        });
        return () => trigger.kill();
      });
    },
    { scope: stageRef },
  );

  return (
    <div
      ref={stageRef}
      id="hero-ground-stage"
      className="pointer-events-none relative mt-gutter-lg h-16 w-full z-20"
    >
      <div
        id="spiderman-web-line"
        className="hidden absolute bottom-12 w-0.5 h-24 bg-warm-cream/85 origin-top"
        aria-hidden="true"
      />
      <LivingNpc
        id="npc-spiderman"
        hero="spiderman"
        initialState="walk"
        startX={24}
        dir={1}
        speed={58}
        frameMs={210}
        actionDelay={3800}
        specialDuration={1200}
        hoverText="SPIDEY-SENSE!"
        specialText="THWIP! WEB-SWING!"
        particleColors={["#FF4D4D", "#FFF4DC", "#74C0FC"]}
        particleCount={6}
        particleSpreadY={-26}
        canExit
        specialType="spiderman-swing"
        webLineId="spiderman-web-line"
        externalBubble={spideyBubble}
        motionPaused={motionPaused}
        ariaLabel="Spider-Man roaming the hero stage — click for web-swing"
        bubbleClassName="border-coral-red text-coral-red"
        spriteClassName="w-14 h-14"
        className="bottom-0 left-4 flex flex-col items-center"
      />
    </div>
  );
}
