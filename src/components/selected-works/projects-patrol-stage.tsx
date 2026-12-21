"use client";

import { useRef, useState } from "react";
import { LivingNpc } from "@/components/pixel-sprites/living-npc";
import { isGlobalMotionPaused } from "@/lib/motion/global-motion";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";

/**
 * Sky-bridge patrol stage in Selected Works (`#projects-patrol-stage`) hosting
 * Thor and Hulk patrolling concurrently across `.pixel-bridge-planks`.
 */
export function ProjectsPatrolStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [hulkTriggerKey, setHulkTriggerKey] = useState(0);
  const [thorBubble, setThorBubble] = useState<{
    text: string;
    key: number;
  } | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_ALLOWED_QUERY, () => {
        const trigger = ScrollTrigger.create({
          trigger: "#work",
          start: "top 75%",
          once: true,
          onEnter: () => {
            if (isGlobalMotionPaused()) return;
            setHulkTriggerKey((prev) => prev + 1);
            setThorBubble((prev) => ({
              text: "EXPLORE!",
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
      id="projects-patrol-stage"
      className="pointer-events-none relative h-16 w-full mb-gutter-lg z-20"
    >
      <div
        className="pointer-events-none absolute bottom-0 inset-x-0 h-2 pixel-bridge-planks border-y border-midnight-navy"
        aria-hidden="true"
      />

      <LivingNpc
        id="npc-thor-projects"
        hero="thor"
        initialState="walk"
        startX={32}
        dir={1}
        speed={52}
        frameMs={220}
        actionDelay={4100}
        specialDuration={1000}
        hoverText="FOR ASGARD!"
        specialText="LIGHTNING!"
        particleColors={["#74C0FC", "#FFE66D", "#FFF4DC"]}
        particleCount={8}
        particleSpreadY={-28}
        externalBubble={thorBubble}
        ariaLabel="Thor patrolling the projects bridge — click for Mjolnir lightning strike"
        bubbleClassName="border-sky-blue text-sky-blue"
        spriteClassName="w-14 h-14"
        className="bottom-0 left-8 flex items-end"
      />

      <LivingNpc
        id="npc-hulk"
        hero="hulk"
        initialState="walk"
        startX={280}
        dir={-1}
        speed={44}
        frameMs={270}
        actionDelay={4500}
        specialDuration={1150}
        hoverText="GRRR!"
        specialText="HULK SMASH!"
        particleColors={["#8CE99A", "#48BB78", "#FFF4DC"]}
        particleCount={10}
        particleSpreadY={-14}
        canExit
        specialType="hulk-smash"
        externalSpecialKey={hulkTriggerKey}
        ariaLabel="Hulk stomping across the projects bridge — click for heavy jump smash"
        bubbleClassName="border-meadow-green text-meadow-green"
        spriteClassName="w-16 h-16"
        className="bottom-0 left-0 flex items-end"
      />
    </div>
  );
}
