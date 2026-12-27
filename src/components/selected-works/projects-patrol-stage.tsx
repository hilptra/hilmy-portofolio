"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { HeroSpriteState } from "@/components/pixel-sprites/hero-sprites";
import { PixelSprite } from "@/components/pixel-sprites/pixel-sprite";
import { useDocumentVisible } from "@/lib/motion/global-motion";
import { gsap } from "@/lib/motion/gsap";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

const THOR_CHARGE_SPARKS = [
  { id: "tc1", x: -16, y: -16, color: "bg-sky-blue" },
  { id: "tc2", x: 16, y: -22, color: "bg-warm-cream" },
  { id: "tc3", x: 0, y: -28, color: "bg-turquoise" },
] as const;

const LIGHTNING_SPARKS = [
  { id: "ls1", x: -28, y: -20, color: "bg-sky-blue" },
  { id: "ls2", x: 26, y: -24, color: "bg-warm-cream" },
  { id: "ls3", x: -20, y: -6, color: "bg-turquoise" },
  { id: "ls4", x: 22, y: -8, color: "bg-sunset-orange" },
  { id: "ls5", x: -6, y: -32, color: "bg-pixel-yellow" },
  { id: "ls6", x: 10, y: -28, color: "bg-sky-blue" },
] as const;

const FIRE_FLAMES = [
  { id: "ff1", left: "-18px", width: "w-2", height: "h-4", color: "bg-sky-blue" },
  { id: "ff2", left: "-9px", width: "w-2.5", height: "h-6", color: "bg-turquoise" },
  { id: "ff3", left: "-1px", width: "w-2.5", height: "h-7", color: "bg-warm-cream" },
  { id: "ff4", left: "8px", width: "w-2", height: "h-5", color: "bg-sunset-orange" },
  { id: "ff5", left: "15px", width: "w-1.5", height: "h-3.5", color: "bg-pixel-yellow" },
] as const;

const FIRE_SMOKE = [
  { id: "fs1", x: -10, y: -26, size: "w-2 h-2", color: "bg-outline/75" },
  { id: "fs2", x: 3, y: -34, size: "w-2.5 h-2.5", color: "bg-midnight-navy/85 border border-outline/45" },
  { id: "fs3", x: 12, y: -22, size: "w-1.5 h-1.5", color: "bg-outline/65" },
] as const;

const HULK_DEBRIS = [
  { id: "hd1", x: -34, y: -16, size: "w-2 h-2", color: "bg-outline" },
  { id: "hd2", x: -22, y: -26, size: "w-1.5 h-1.5", color: "bg-meadow-green" },
  { id: "hd3", x: -10, y: -20, size: "w-2 h-1.5", color: "bg-sunset-orange/80" },
  { id: "hd4", x: 12, y: -22, size: "w-2 h-1.5", color: "bg-outline" },
  { id: "hd5", x: 24, y: -26, size: "w-1.5 h-1.5", color: "bg-meadow-green" },
  { id: "hd6", x: 34, y: -14, size: "w-2 h-2", color: "bg-outline-variant" },
] as const;

interface LightningOverlayGeometry {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function ProjectsPatrolStage() {
  const stageRef = useRef<HTMLDivElement>(null);

  // Thor refs
  const thorPosRef = useRef<HTMLDivElement>(null);
  const thorBtnRef = useRef<HTMLButtonElement>(null);
  const thorFlipRef = useRef<HTMLSpanElement>(null);
  const thorSparksRef = useRef<HTMLDivElement>(null);

  // Fixed viewport lightning overlay refs
  const lightningOverlayRef = useRef<SVGSVGElement>(null);
  const lightningGlowPathRef = useRef<SVGPathElement>(null);
  const lightningCyanPathRef = useRef<SVGPathElement>(null);
  const lightningCorePathRef = useRef<SVGPathElement>(null);
  const lightningBranchRef = useRef<SVGPathElement>(null);

  // 5-second burning target refs (inside stage coordinates)
  const targetZoneRef = useRef<HTMLDivElement>(null);
  const lightningFlashRef = useRef<HTMLDivElement>(null);
  const lightningSparksRef = useRef<HTMLDivElement>(null);
  const fireGroupRef = useRef<HTMLDivElement>(null);

  // Hulk & ground-smash refs
  const hulkPosRef = useRef<HTMLDivElement>(null);
  const hulkBtnRef = useRef<HTMLButtonElement>(null);
  const hulkFlipRef = useRef<HTMLSpanElement>(null);
  const hulkImpactZoneRef = useRef<HTMLDivElement>(null);
  const hulkFlashRef = useRef<HTMLDivElement>(null);
  const hulkCrackRef = useRef<SVGSVGElement>(null);
  const hulkDebrisRef = useRef<HTMLDivElement>(null);

  // Lifecycle & interaction refs
  const thorBusyRef = useRef(false);
  const hulkBusyRef = useRef(false);
  const thorTlRef = useRef<gsap.core.Timeline | null>(null);
  const fireTlRef = useRef<gsap.core.Timeline | null>(null);
  const hulkTlRef = useRef<gsap.core.Timeline | null>(null);
  const thorBubbleTimerRef = useRef<number | null>(null);
  const hulkBubbleTimerRef = useRef<number | null>(null);
  const thorPoseTimerRef = useRef<number | null>(null);
  const hulkPoseTimerRef = useRef<number | null>(null);
  const thorTargetRatioRef = useRef(0.5);

  // Patrol kinematics refs (mutated in rAF, never triggering React re-renders)
  const patrolRef = useRef({
    initialized: false,
    thorX: 24,
    thorDir: 1 as 1 | -1,
    thorPauseUntil: 0,
    thorHovered: false,
    thorFocused: false,
    hulkX: 220,
    hulkDir: -1 as 1 | -1,
    hulkPauseUntil: 0,
    hulkHovered: false,
    hulkFocused: false,
  });

  const motionDisabled = useRpgMotionDisabled();
  const docVisible = useDocumentVisible();
  const [inView, setInView] = useState(false);
  const [lightningBox, setLightningBox] =
    useState<LightningOverlayGeometry | null>(null);

  const [thorPose, setThorPose] = useState<{
    state: HeroSpriteState;
    frame: number;
  }>({ state: "walk", frame: 0 });
  const [hulkPose, setHulkPose] = useState<{
    state: HeroSpriteState;
    frame: number;
  }>({ state: "walk", frame: 0 });

  const [thorBubble, setThorBubble] = useState<string | null>(null);
  const [hulkBubble, setHulkBubble] = useState<string | null>(null);

  // Observe whether the bridge stage is visible in viewport
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.08 },
    );

    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Pause or resume active interaction timelines when leaving/entering viewport
  useEffect(() => {
    const timelines = [thorTlRef.current, fireTlRef.current, hulkTlRef.current];
    for (const tl of timelines) {
      if (!tl) continue;
      if (inView && !motionDisabled) {
        tl.resume();
      } else {
        tl.pause();
      }
    }
  }, [inView, motionDisabled]);

  // Reset timelines and visuals when motion is disabled
  useEffect(() => {
    if (!motionDisabled) {
      if (thorPoseTimerRef.current !== null) {
        window.clearTimeout(thorPoseTimerRef.current);
        thorPoseTimerRef.current = null;
      }
      if (hulkPoseTimerRef.current !== null) {
        window.clearTimeout(hulkPoseTimerRef.current);
        hulkPoseTimerRef.current = null;
      }
      return;
    }

    thorTlRef.current?.kill();
    thorTlRef.current = null;
    fireTlRef.current?.kill();
    fireTlRef.current = null;
    hulkTlRef.current?.kill();
    hulkTlRef.current = null;
    thorBusyRef.current = false;
    hulkBusyRef.current = false;

    if (stageRef.current) gsap.set(stageRef.current, { x: 0, y: 0 });
    if (thorBtnRef.current) gsap.set(thorBtnRef.current, { y: 0, scale: 1 });
    if (hulkBtnRef.current) gsap.set(hulkBtnRef.current, { y: 0, scale: 1 });
    if (lightningOverlayRef.current) {
      gsap.set(lightningOverlayRef.current, { opacity: 0 });
    }
    const hideTargets = [
      thorSparksRef.current,
      lightningFlashRef.current,
      lightningSparksRef.current,
      fireGroupRef.current,
      hulkFlashRef.current,
      hulkCrackRef.current,
      hulkDebrisRef.current,
    ].filter(Boolean);
    if (hideTargets.length > 0) {
      gsap.set(hideTargets, { opacity: 0 });
    }
  }, [motionDisabled]);

  // Cleanup all timelines & timers on unmount
  useEffect(() => {
    return () => {
      thorTlRef.current?.kill();
      fireTlRef.current?.kill();
      hulkTlRef.current?.kill();
      if (thorBubbleTimerRef.current !== null) {
        window.clearTimeout(thorBubbleTimerRef.current);
      }
      if (hulkBubbleTimerRef.current !== null) {
        window.clearTimeout(hulkBubbleTimerRef.current);
      }
      if (thorPoseTimerRef.current !== null) {
        window.clearTimeout(thorPoseTimerRef.current);
      }
      if (hulkPoseTimerRef.current !== null) {
        window.clearTimeout(hulkPoseTimerRef.current);
      }
    };
  }, []);

  // Natural NPC Patrol Loop (Thor on left, Hulk on right — independent, pauses on hover)
  useEffect(() => {
    const stage = stageRef.current;
    const thorPos = thorPosRef.current;
    const hulkPos = hulkPosRef.current;
    const thorBtn = thorBtnRef.current;
    const hulkBtn = hulkBtnRef.current;
    const thorFlip = thorFlipRef.current;
    const hulkFlip = hulkFlipRef.current;
    if (
      !stage ||
      !thorPos ||
      !hulkPos ||
      !thorBtn ||
      !hulkBtn ||
      !thorFlip ||
      !hulkFlip
    ) {
      return;
    }

    const bounds = { thorMin: 4, thorMax: 120, hulkMin: 180, hulkMax: 270 };
    const measureBounds = () => {
      const w = stage.clientWidth || 340;
      const thorW = thorBtn.offsetWidth || 56;
      const hulkW = hulkBtn.offsetWidth || 64;
      const thorMin = 4;
      const thorMax = Math.max(thorMin + 28, Math.floor(w * 0.42) - thorW);
      const hulkMax = Math.max(thorMax + 24, w - hulkW - 4);
      const hulkMin = Math.max(thorMax + 12, Math.floor(w * 0.56));
      bounds.thorMin = thorMin;
      bounds.thorMax = thorMax;
      bounds.hulkMin = hulkMin;
      bounds.hulkMax = hulkMax;
    };

    measureBounds();

    const p = patrolRef.current;
    if (!p.initialized) {
      p.thorX = Math.min(bounds.thorMax, 24);
      p.hulkX = Math.max(bounds.hulkMin, bounds.hulkMax - 24);
      p.initialized = true;
    } else {
      p.thorX = Math.max(bounds.thorMin, Math.min(bounds.thorMax, p.thorX));
      p.hulkX = Math.max(bounds.hulkMin, Math.min(bounds.hulkMax, p.hulkX));
    }

    thorPos.style.transform = `translate3d(${p.thorX}px, 0px, 0)`;
    hulkPos.style.transform = `translate3d(${p.hulkX}px, 0px, 0)`;
    thorFlip.style.transform = `scaleX(${p.thorDir})`;
    hulkFlip.style.transform = `scaleX(${p.hulkDir})`;

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(() => {
        measureBounds();
        if (motionDisabled || !inView || !docVisible) {
          p.thorX = Math.max(bounds.thorMin, Math.min(bounds.thorMax, p.thorX));
          p.hulkX = Math.max(bounds.hulkMin, Math.min(bounds.hulkMax, p.hulkX));
          thorPos.style.transform = `translate3d(${p.thorX}px, 0px, 0)`;
          hulkPos.style.transform = `translate3d(${p.hulkX}px, 0px, 0)`;
        }
      });
      resizeObserver.observe(stage);
    }

    if (motionDisabled || !inView || !docVisible) {
      return () => {
        resizeObserver?.disconnect();
      };
    }

    let rafId = 0;
    let lastTime = performance.now();
    let thorFrameTimer = 0;
    let thorStep = 0;
    let hulkFrameTimer = 0;
    let hulkStep = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const { thorMin, thorMax, hulkMin, hulkMax } = bounds;

      // Thor left-zone patrol
      if (!thorBusyRef.current && !p.thorHovered && !p.thorFocused) {
        if (now >= p.thorPauseUntil) {
          p.thorX += p.thorDir * 44 * dt;
          if (p.thorX >= thorMax) {
            p.thorX = thorMax;
            p.thorDir = -1;
            p.thorPauseUntil = now + 550;
            thorStep = 0;
            thorFrameTimer = 0;
            setThorPose((prev) =>
              prev.state === "idle" ? prev : { ...prev, state: "idle" },
            );
          } else if (p.thorX <= thorMin) {
            p.thorX = thorMin;
            p.thorDir = 1;
            p.thorPauseUntil = now + 550;
            thorStep = 0;
            thorFrameTimer = 0;
            setThorPose((prev) =>
              prev.state === "idle" ? prev : { ...prev, state: "idle" },
            );
          } else {
            thorFrameTimer += dt * 1000;
            if (thorFrameTimer >= 230) {
              thorFrameTimer = 0;
              thorStep = (thorStep + 1) % 2;
            }
            setThorPose((prev) =>
              prev.state === "walk" ? prev : { state: "walk", frame: 0 },
            );
          }
          const thorBobY = now < p.thorPauseUntil ? 0 : thorStep === 0 ? -1 : 0.7;
          thorPos.style.transform = `translate3d(${p.thorX}px, 0px, 0)`;
          thorFlip.style.transform = `scaleX(${p.thorDir}) translateY(${thorBobY}px)`;
        }
      }

      // Hulk right-zone patrol
      if (!hulkBusyRef.current && !p.hulkHovered && !p.hulkFocused) {
        if (now >= p.hulkPauseUntil) {
          p.hulkX += p.hulkDir * 36 * dt;
          if (p.hulkX >= hulkMax) {
            p.hulkX = hulkMax;
            p.hulkDir = -1;
            p.hulkPauseUntil = now + 680;
            hulkStep = 0;
            hulkFrameTimer = 0;
            setHulkPose((prev) =>
              prev.state === "idle" ? prev : { ...prev, state: "idle" },
            );
          } else if (p.hulkX <= hulkMin) {
            p.hulkX = hulkMin;
            p.hulkDir = 1;
            p.hulkPauseUntil = now + 680;
            hulkStep = 0;
            hulkFrameTimer = 0;
            setHulkPose((prev) =>
              prev.state === "idle" ? prev : { ...prev, state: "idle" },
            );
          } else {
            hulkFrameTimer += dt * 1000;
            if (hulkFrameTimer >= 270) {
              hulkFrameTimer = 0;
              hulkStep = (hulkStep + 1) % 2;
            }
            setHulkPose((prev) =>
              prev.state === "walk" ? prev : { state: "walk", frame: 0 },
            );
          }
          const hulkBobY = now < p.hulkPauseUntil ? 0 : hulkStep === 0 ? -1 : 0.7;
          hulkPos.style.transform = `translate3d(${p.hulkX}px, 0px, 0)`;
          hulkFlip.style.transform = `scaleX(${p.hulkDir}) translateY(${hulkBobY}px)`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
    };
  }, [motionDisabled, inView, docVisible]);

  const showThorBubble = useCallback((text: string, durationMs = 1600) => {
    setThorBubble(text);
    if (thorBubbleTimerRef.current !== null) {
      window.clearTimeout(thorBubbleTimerRef.current);
    }
    thorBubbleTimerRef.current = window.setTimeout(() => {
      setThorBubble(null);
      thorBubbleTimerRef.current = null;
    }, durationMs);
  }, []);

  const showHulkBubble = useCallback((text: string, durationMs = 1600) => {
    setHulkBubble(text);
    if (hulkBubbleTimerRef.current !== null) {
      window.clearTimeout(hulkBubbleTimerRef.current);
    }
    hulkBubbleTimerRef.current = window.setTimeout(() => {
      setHulkBubble(null);
      hulkBubbleTimerRef.current = null;
    }, durationMs);
  }, []);

  // Consistent hover behavior matching LivingNpc (`living-npc.tsx`)
  const handleThorMouseEnter = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const p = patrolRef.current;
      const btn = thorBtnRef.current;
      p.thorHovered = true;
      if (btn && !thorBusyRef.current) {
        const r = btn.getBoundingClientRect();
        p.thorDir = event.clientX < r.left + r.width / 2 ? -1 : 1;
        if (thorFlipRef.current) {
          thorFlipRef.current.style.transform = `scaleX(${p.thorDir})`;
        }
        setThorPose({ state: "idle", frame: 0 });
      }
      showThorBubble("FOR ASGARD!", 1100);
    },
    [showThorBubble],
  );

  const handleThorMouseLeave = useCallback(() => {
    const p = patrolRef.current;
    p.thorHovered = false;
    if (!thorBusyRef.current && !p.thorFocused && !motionDisabled) {
      setThorPose((prev) => ({ state: "walk", frame: prev.frame }));
    }
  }, [motionDisabled]);

  const handleThorFocus = useCallback(() => {
    patrolRef.current.thorFocused = true;
    if (!thorBusyRef.current) {
      setThorPose({ state: "idle", frame: 0 });
    }
    showThorBubble("FOR ASGARD!", 1100);
  }, [showThorBubble]);

  const handleThorBlur = useCallback(() => {
    const p = patrolRef.current;
    p.thorFocused = false;
    if (!thorBusyRef.current && !p.thorHovered && !motionDisabled) {
      setThorPose((prev) => ({ state: "walk", frame: prev.frame }));
    }
  }, [motionDisabled]);

  const handleHulkMouseEnter = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const p = patrolRef.current;
      const btn = hulkBtnRef.current;
      p.hulkHovered = true;
      if (btn && !hulkBusyRef.current) {
        const r = btn.getBoundingClientRect();
        p.hulkDir = event.clientX < r.left + r.width / 2 ? -1 : 1;
        if (hulkFlipRef.current) {
          hulkFlipRef.current.style.transform = `scaleX(${p.hulkDir})`;
        }
        setHulkPose({ state: "idle", frame: 0 });
      }
      showHulkBubble("GRRR!", 1100);
    },
    [showHulkBubble],
  );

  const handleHulkMouseLeave = useCallback(() => {
    const p = patrolRef.current;
    p.hulkHovered = false;
    if (!hulkBusyRef.current && !p.hulkFocused && !motionDisabled) {
      setHulkPose((prev) => ({ state: "walk", frame: prev.frame }));
    }
  }, [motionDisabled]);

  const handleHulkFocus = useCallback(() => {
    patrolRef.current.hulkFocused = true;
    if (!hulkBusyRef.current) {
      setHulkPose({ state: "idle", frame: 0 });
    }
    showHulkBubble("GRRR!", 1100);
  }, [showHulkBubble]);

  const handleHulkBlur = useCallback(() => {
    const p = patrolRef.current;
    p.hulkFocused = false;
    if (!hulkBusyRef.current && !p.hulkHovered && !motionDisabled) {
      setHulkPose((prev) => ({ state: "walk", frame: prev.frame }));
    }
  }, [motionDisabled]);

  // Run fixed-viewport SVG lightning strike timeline once lightningBox mounts
  useEffect(() => {
    if (!lightningBox || motionDisabled) return;

    const overlay = lightningOverlayRef.current;
    const glowPath = lightningGlowPathRef.current;
    const cyanPath = lightningCyanPathRef.current;
    const corePath = lightningCorePathRef.current;
    const branchPath = lightningBranchRef.current;
    const stage = stageRef.current;
    const thorBtn = thorBtnRef.current;
    const thorSparks = thorSparksRef.current;
    const lightningFlash = lightningFlashRef.current;
    const lightningSparks = lightningSparksRef.current;
    const fireGroup = fireGroupRef.current;

    if (
      !overlay ||
      !glowPath ||
      !cyanPath ||
      !corePath ||
      !branchPath ||
      !stage ||
      !thorBtn ||
      !thorSparks ||
      !lightningFlash ||
      !lightningSparks ||
      !fireGroup
    ) {
      return;
    }

    const mainLen = corePath.getTotalLength();
    const branchLen = branchPath.getTotalLength();

    fireTlRef.current?.kill();
    fireTlRef.current = null;
    gsap.set([fireGroup, lightningFlash, lightningSparks], { opacity: 0 });
    gsap.set([glowPath, cyanPath, corePath], {
      strokeDasharray: mainLen,
      strokeDashoffset: mainLen,
    });
    gsap.set(branchPath, {
      strokeDasharray: branchLen,
      strokeDashoffset: branchLen,
    });
    gsap.set(overlay, { opacity: 1 });

    const chargeNodes =
      thorSparks.querySelectorAll<HTMLElement>("[data-charge-spark]");
    const hitSparkNodes =
      lightningSparks.querySelectorAll<HTMLElement>("[data-hit-spark]");
    const flameNodes = fireGroup.querySelectorAll<HTMLElement>("[data-flame]");
    const smokeNodes = fireGroup.querySelectorAll<HTMLElement>("[data-smoke]");

    let active = true;

    const syncOverlayGeometry = () => {
      if (!active || !thorTlRef.current) return;
      const currentStage = stageRef.current;
      const currentOverlay = lightningOverlayRef.current;
      if (!currentStage || !currentOverlay) return;

      const w = currentStage.clientWidth || 340;
      const minTarget = Math.max(44, Math.floor(w * 0.14));
      const maxTarget = Math.max(minTarget + 32, Math.floor(w * 0.86));
      const targetX = Math.max(
        minTarget,
        Math.min(maxTarget, Math.round(thorTargetRatioRef.current * w)),
      );

      if (targetZoneRef.current) {
        gsap.set(targetZoneRef.current, { x: targetX });
      }

      const stageRect = currentStage.getBoundingClientRect();
      const headerEl = document.querySelector("header");
      const navbarBottom = headerEl
        ? Math.max(0, Math.round(headerEl.getBoundingClientRect().bottom))
        : 64;

      const endX = Math.round(stageRect.left + targetX);
      const endY = Math.round(stageRect.bottom - 4);
      const startY = Math.min(navbarBottom, Math.max(0, endY - 100));
      const height = Math.max(100, endY - startY);
      const width = w < 640 ? 84 : 112;

      currentOverlay.style.left = `${Math.round(endX - width / 2)}px`;
      currentOverlay.style.top = `${startY}px`;
      currentOverlay.style.width = `${width}px`;
      currentOverlay.style.height = `${height}px`;
    };

    const tl = gsap.timeline({
      onComplete: () => {
        active = false;
        gsap.ticker.remove(syncOverlayGeometry);
        thorTlRef.current = null;
        thorBusyRef.current = false;
        setLightningBox(null);
        patrolRef.current.thorPauseUntil = performance.now() + 250;
        setThorPose({
          state:
            patrolRef.current.thorHovered || patrolRef.current.thorFocused
              ? "idle"
              : "walk",
          frame: 0,
        });
      },
    });
    thorTlRef.current = tl;
    syncOverlayGeometry();
    gsap.ticker.add(syncOverlayGeometry);

    // 1–3. Thor stops, raises Mjolnir, energy gathers around hammer
    tl.call(() => {
      setThorPose({ state: "special", frame: 0 });
    })
      .to(thorBtn, { y: -4, duration: 0.16, ease: "power1.out" })
      .fromTo(
        thorSparks,
        { opacity: 1 },
        { opacity: 0, duration: 0.34, ease: "power2.out" },
        "<",
      )
      .fromTo(
        chargeNodes,
        { x: 0, y: 0 },
        {
          x: (i) => THOR_CHARGE_SPARKS[i]?.x ?? 0,
          y: (i) => THOR_CHARGE_SPARKS[i]?.y ?? -16,
          duration: 0.32,
          ease: "power2.out",
        },
        "<",
      )

      // 4–5. Lightning streaks down from below navbar to random target on bridge
      .addLabel("strikeStart")
      .to(
        [glowPath, cyanPath, corePath],
        {
          strokeDashoffset: 0,
          duration: 0.28,
          ease: "none",
        },
        "strikeStart",
      )
      .to(
        branchPath,
        {
          strokeDashoffset: 0,
          duration: 0.2,
          ease: "none",
        },
        "strikeStart+=0.08",
      )
      .addLabel("impact", "strikeStart+=0.29")
      // Hold visible electric flicker on impact
      .to(
        overlay,
        {
          opacity: 0.72,
          duration: 0.06,
          repeat: 7,
          yoyo: true,
          ease: "none",
        },
        "impact",
      )
      .to(
        overlay,
        { opacity: 0, duration: 0.24, ease: "power1.out" },
        "impact+=0.52",
      )

      // 6. Impact flash + electric sparks + micro-shake
      .fromTo(
        lightningFlash,
        { opacity: 1, scale: 0.55 },
        { opacity: 0, scale: 2.0, duration: 0.42, ease: "power2.out" },
        "impact",
      )
      .fromTo(
        lightningSparks,
        { opacity: 1 },
        { opacity: 0, duration: 0.55, ease: "power2.out" },
        "impact",
      )
      .fromTo(
        hitSparkNodes,
        { x: 0, y: 0 },
        {
          x: (i) => LIGHTNING_SPARKS[i]?.x ?? 0,
          y: (i) => LIGHTNING_SPARKS[i]?.y ?? -18,
          duration: 0.52,
          ease: "power2.out",
        },
        "impact",
      )
      .to(
        stage,
        { x: 2, y: 1.5, duration: 0.04, repeat: 3, yoyo: true, ease: "none" },
        "impact",
      )
      .set(stage, { x: 0, y: 0 }, "impact+=0.18")

      // 7. Supporting scorched embers + periodic electric crackle after lightning hits
      .call(
        () => {
          fireTlRef.current?.kill();
          const fireTl = gsap.timeline({
            onComplete: () => {
              fireTlRef.current = null;
              gsap.set(fireGroup, { opacity: 0, scaleY: 1 });
              gsap.set(lightningSparks, { opacity: 0 });
            },
          });
          fireTlRef.current = fireTl;

          fireTl
            .fromTo(
              fireGroup,
              { opacity: 0, scaleY: 0.4, transformOrigin: "bottom center" },
              { opacity: 0.85, scaleY: 0.9, duration: 0.18, ease: "power2.out" },
            )
            .fromTo(
              flameNodes,
              { scaleY: 0.65, y: 2 },
              {
                scaleY: 1.05,
                y: -2,
                duration: 0.18,
                stagger: 0.04,
                repeat: 11,
                yoyo: true,
                ease: "steps(2)",
              },
              "<",
            )
            .fromTo(
              smokeNodes,
              { opacity: 0.65, y: 0 },
              {
                opacity: 0,
                y: -16,
                duration: 0.95,
                stagger: 0.16,
                repeat: 1,
                ease: "power1.out",
              },
              "<",
            )
            .fromTo(
              lightningSparks,
              { opacity: 0.95 },
              {
                opacity: 0,
                duration: 0.36,
                repeat: 2,
                repeatDelay: 0.52,
                ease: "power2.out",
              },
              0.35,
            )
            .to(fireGroup, {
              opacity: 0,
              scaleY: 0.2,
              duration: 0.35,
              ease: "power2.out",
            });
        },
        [],
        "impact+=0.18",
      )

      // 8. Thor lowers Mjolnir and returns to normal patrol
      .to(
        thorBtn,
        { y: 0, duration: 0.18, ease: "power2.out" },
        "impact+=0.52",
      )
      .call(
        () => {
          setThorPose({ state: "idle", frame: 0 });
        },
        [],
        "impact+=0.6",
      )
      .to({}, { duration: 0.22 });

    return () => {
      active = false;
      gsap.ticker.remove(syncOverlayGeometry);
      tl.kill();
    };
  }, [lightningBox, motionDisabled]);

  // Thor Click Interaction: calculate safe bridge target & viewport path from below navbar
  const handleThorClick = useCallback(() => {
    if (thorBusyRef.current) return;

    showThorBubble("LIGHTNING!", 1600);

    if (motionDisabled) {
      setThorPose({ state: "special", frame: 0 });
      if (thorPoseTimerRef.current !== null) {
        window.clearTimeout(thorPoseTimerRef.current);
      }
      thorPoseTimerRef.current = window.setTimeout(() => {
        thorPoseTimerRef.current = null;
        setThorPose({ state: "idle", frame: 0 });
      }, 900);
      return;
    }

    const stage = stageRef.current;
    const targetZone = targetZoneRef.current;
    if (!stage || !targetZone) return;

    thorBusyRef.current = true;
    thorTlRef.current?.kill();

    const w = stage.clientWidth || 340;
    const minTarget = Math.max(44, Math.floor(w * 0.14));
    const maxTarget = Math.max(minTarget + 32, Math.floor(w * 0.86));
    const targetX = Math.round(
      minTarget + Math.random() * (maxTarget - minTarget),
    );
    thorTargetRatioRef.current = targetX / w;

    const stageRect = stage.getBoundingClientRect();
    const headerEl = document.querySelector("header");
    const navbarBottom = headerEl
      ? Math.max(0, Math.round(headerEl.getBoundingClientRect().bottom))
      : 64;

    const endX = Math.round(stageRect.left + targetX);
    const endY = Math.round(stageRect.bottom - 4);
    const startY = Math.min(navbarBottom, Math.max(0, endY - 100));
    const height = Math.max(100, endY - startY);
    const width = w < 640 ? 84 : 112;

    gsap.set(targetZone, { x: targetX });
    setLightningBox({
      left: Math.round(endX - width / 2),
      top: startY,
      width,
      height,
    });
  }, [motionDisabled, showThorBubble]);

  // Hulk Click Interaction: Growth Transformation -> Ground Stomp (cracks + debris) -> Recovery
  const handleHulkClick = useCallback(() => {
    if (hulkBusyRef.current) return;

    showHulkBubble("HULK SMASH!", 1800);

    if (motionDisabled) {
      setHulkPose({ state: "special", frame: 0 });
      if (hulkPoseTimerRef.current !== null) {
        window.clearTimeout(hulkPoseTimerRef.current);
      }
      hulkPoseTimerRef.current = window.setTimeout(() => {
        hulkPoseTimerRef.current = null;
        setHulkPose({ state: "idle", frame: 0 });
      }, 900);
      return;
    }

    const stage = stageRef.current;
    const hulkBtn = hulkBtnRef.current;
    const hulkImpactZone = hulkImpactZoneRef.current;
    const hulkFlash = hulkFlashRef.current;
    const hulkCrack = hulkCrackRef.current;
    const hulkDebris = hulkDebrisRef.current;

    if (
      !stage ||
      !hulkBtn ||
      !hulkImpactZone ||
      !hulkFlash ||
      !hulkCrack ||
      !hulkDebris
    ) {
      return;
    }

    hulkBusyRef.current = true;
    hulkTlRef.current?.kill();

    const rawHulkX = patrolRef.current.hulkX + (hulkBtn.offsetWidth || 64) / 2;
    const stageWidth = stage.clientWidth || 340;
    const hulkX = Math.max(
      48,
      Math.min(Math.max(48, stageWidth - 48), rawHulkX),
    );
    gsap.set(hulkImpactZone, { x: hulkX });

    const debrisNodes =
      hulkDebris.querySelectorAll<HTMLElement>("[data-debris]");

    const tl = gsap.timeline({
      onComplete: () => {
        hulkTlRef.current = null;
        hulkBusyRef.current = false;
        patrolRef.current.hulkPauseUntil = performance.now() + 250;
        setHulkPose({
          state:
            patrolRef.current.hulkHovered || patrolRef.current.hulkFocused
              ? "idle"
              : "walk",
          frame: 0,
        });
      },
    });
    hulkTlRef.current = tl;

    // A. Growth Transformation (bottom-anchored so feet stay planted)
    tl.call(() => {
      setHulkPose({ state: "idle", frame: 0 });
    })
      .to(hulkBtn, {
        scale: 1.18,
        duration: 0.24,
        ease: "steps(3)",
      })
      .call(() => {
        setHulkPose({ state: "special", frame: 0 });
      })
      .to(hulkBtn, {
        scale: 1.38,
        duration: 0.28,
        ease: "steps(3)",
      })

      // B. Ground Stomp
      .call(() => {
        setHulkPose({ state: "jump", frame: 0 });
      })
      .to(hulkBtn, {
        y: -16,
        duration: 0.2,
        ease: "power2.out",
      })
      .call(() => {
        setHulkPose({ state: "special", frame: 0 });
      })
      .to(hulkBtn, {
        y: 0,
        duration: 0.13,
        ease: "power4.in",
      })
      .addLabel("stompImpact")
      .fromTo(
        hulkFlash,
        { opacity: 0.95, scale: 0.45 },
        { opacity: 0, scale: 1.7, duration: 0.28, ease: "power2.out" },
        "stompImpact",
      )
      .fromTo(
        hulkCrack,
        { opacity: 0, scaleX: 0.3, transformOrigin: "center bottom" },
        { opacity: 1, scaleX: 1, duration: 0.14, ease: "power2.out" },
        "stompImpact",
      )
      .fromTo(
        hulkDebris,
        { opacity: 1 },
        { opacity: 0, duration: 0.52, ease: "power2.out" },
        "stompImpact",
      )
      .fromTo(
        debrisNodes,
        { x: 0, y: 0 },
        {
          x: (i) => HULK_DEBRIS[i]?.x ?? 0,
          y: (i) => HULK_DEBRIS[i]?.y ?? -16,
          duration: 0.48,
          ease: "power2.out",
        },
        "stompImpact",
      )
      .to(
        stage,
        { x: 3, y: 2.5, duration: 0.045, repeat: 6, yoyo: true, ease: "none" },
        "stompImpact",
      )
      .set(stage, { x: 0, y: 0 }, "stompImpact+=0.34")

      // C. Recovery
      .to(
        hulkCrack,
        { opacity: 0, duration: 0.85, ease: "power2.out" },
        "stompImpact+=0.75",
      )
      .call(
        () => {
          setHulkPose({ state: "idle", frame: 0 });
        },
        [],
        "stompImpact+=0.65",
      )
      .to(
        hulkBtn,
        { scale: 1, duration: 0.42, ease: "power2.out" },
        "stompImpact+=0.7",
      );
  }, [motionDisabled, showHulkBubble]);

  const displayedThorPose =
    motionDisabled && thorPose.state !== "special"
      ? { state: "idle" as const, frame: 0 }
      : thorPose;
  const displayedHulkPose =
    motionDisabled && hulkPose.state !== "special"
      ? { state: "idle" as const, frame: 0 }
      : hulkPose;

  return (
    <div
      ref={stageRef}
      id="projects-patrol-stage"
      className="pointer-events-none relative h-16 w-full mb-gutter-lg z-20"
    >
      {/* Fixed Viewport SVG Overlay via Portal (unclipped, exact navbar-to-bridge coordinates) */}
      {lightningBox &&
        typeof document !== "undefined" &&
        createPortal(
          <svg
            ref={lightningOverlayRef}
            aria-hidden="true"
            viewBox="0 0 100 300"
            preserveAspectRatio="none"
            style={{
              position: "fixed",
              left: `${lightningBox.left}px`,
              top: `${lightningBox.top}px`,
              width: `${lightningBox.width}px`,
              height: `${lightningBox.height}px`,
              zIndex: 45,
            }}
            className="pointer-events-none overflow-visible drop-shadow-[0_0_14px_rgba(116,192,252,0.95)]"
          >
            {/* Outer Electric-Blue Glow */}
            <path
              ref={lightningGlowPathRef}
              d="M50 0 L38 48 L64 90 L30 144 L62 192 L28 248 L50 300"
              fill="none"
              stroke="#74C0FC"
              strokeOpacity="0.55"
              strokeWidth="12"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            {/* Secondary Jagged Branches */}
            <path
              ref={lightningBranchRef}
              d="M58 88 L84 120 L70 148 M34 140 L10 176 L26 202 M58 190 L88 228 M32 244 L12 276"
              fill="none"
              stroke="#38D9C5"
              strokeWidth="3.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            {/* Cyan Mid Bolt */}
            <path
              ref={lightningCyanPathRef}
              d="M50 0 L38 48 L64 90 L30 144 L62 192 L28 248 L50 300"
              fill="none"
              stroke="#38D9C5"
              strokeWidth="5.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            {/* Bright White-Cream Inner Core */}
            <path
              ref={lightningCorePathRef}
              d="M50 0 L38 48 L64 90 L30 144 L62 192 L28 248 L50 300"
              fill="none"
              stroke="#FFF4DC"
              strokeWidth="2.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </svg>,
          document.body,
        )}

      {/* Thor Random-Target Impact & 5s Burning Effect Layer */}
      <div
        ref={targetZoneRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1 left-0 z-10"
      >
        <div
          ref={lightningFlashRef}
          className="pointer-events-none absolute bottom-1 left-0 -translate-x-1/2 w-12 h-12 bg-warm-cream/80 border-2 border-sky-blue opacity-0"
        />
        <div
          ref={lightningSparksRef}
          className="pointer-events-none absolute bottom-3 left-0 -translate-x-1/2 opacity-0"
        >
          {LIGHTNING_SPARKS.map((spark) => (
            <span
              key={spark.id}
              data-hit-spark
              className={`absolute w-1.5 h-1.5 ${spark.color}`}
            />
          ))}
        </div>
        <div
          ref={fireGroupRef}
          className="pointer-events-none absolute bottom-0 left-0 -translate-x-1/2 opacity-0"
        >
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-midnight-navy border-t border-turquoise/90" />
          {FIRE_FLAMES.map((flame) => (
            <span
              key={flame.id}
              data-flame
              style={{ left: flame.left, transformOrigin: "bottom center" }}
              className={`absolute bottom-0.5 ${flame.width} ${flame.height} ${flame.color}`}
            />
          ))}
          {FIRE_SMOKE.map((smoke) => (
            <span
              key={smoke.id}
              data-smoke
              style={{ left: `${smoke.x}px`, top: `${smoke.y}px` }}
              className={`absolute ${smoke.size} ${smoke.color}`}
            />
          ))}
        </div>
      </div>

      {/* Hulk Stomp Cracks & Debris Layer */}
      <div
        ref={hulkImpactZoneRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-10"
      >
        <div
          ref={hulkFlashRef}
          className="pointer-events-none absolute bottom-1 left-0 -translate-x-1/2 w-12 h-8 bg-warm-cream/75 border-2 border-meadow-green opacity-0"
        />
        <svg
          ref={hulkCrackRef}
          viewBox="0 0 96 18"
          className="pointer-events-none absolute -bottom-1 left-0 -translate-x-1/2 w-24 h-4 opacity-0"
        >
          <path
            d="M48 2 L36 8 L22 6 L8 14 M48 2 L60 9 L74 7 L88 15 M48 2 L44 13 L53 16"
            fill="none"
            stroke="#171B35"
            strokeWidth="3"
            strokeLinecap="square"
          />
          <path
            d="M48 2 L36 8 L22 6 L8 14 M48 2 L60 9 L74 7 L88 15"
            fill="none"
            stroke="#8CE99A"
            strokeOpacity="0.65"
            strokeWidth="1"
            strokeLinecap="square"
          />
        </svg>
        <div
          ref={hulkDebrisRef}
          className="pointer-events-none absolute bottom-1 left-0 -translate-x-1/2 opacity-0"
        >
          {HULK_DEBRIS.map((debris) => (
            <span
              key={debris.id}
              data-debris
              className={`absolute ${debris.size} ${debris.color}`}
            />
          ))}
        </div>
      </div>

      {/* Thor NPC (Left Patrol Zone — outer wrapper holds patrol X, inner button handles hover & GSAP) */}
      <div
        ref={thorPosRef}
        className="pointer-events-none absolute bottom-0 left-0 z-20 flex items-end"
      >
        <button
          ref={thorBtnRef}
          id="npc-thor-projects"
          type="button"
          onMouseEnter={handleThorMouseEnter}
          onMouseLeave={handleThorMouseLeave}
          onFocus={handleThorFocus}
          onBlur={handleThorBlur}
          onClick={handleThorClick}
          aria-label="Thor patrolling the projects bridge — click to summon lightning"
          className="pointer-events-auto relative flex items-end justify-center w-14 h-14 cursor-pointer bg-transparent border-0 p-0 transition-[filter] duration-150 hover:drop-shadow-[0_0_6px_rgba(255,230,109,0.7)] focus-visible:outline-2 focus-visible:outline-pixel-yellow focus-visible:outline-offset-2"
        >
          <div
            ref={thorSparksRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 opacity-0"
          >
            {THOR_CHARGE_SPARKS.map((spark) => (
              <span
                key={spark.id}
                data-charge-spark
                className={`absolute w-1.5 h-1.5 ${spark.color}`}
              />
            ))}
          </div>

          {thorBubble && (
            <span
              role="status"
              aria-live="polite"
              className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap bg-midnight-navy text-sky-blue border-2 border-sky-blue px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase shadow-[2px_2px_0_0_var(--rpg-shadow-color)]"
            >
              {thorBubble}
            </span>
          )}

          <span ref={thorFlipRef} className="npc-sprite-flip">
            <PixelSprite
              hero="thor"
              state={displayedThorPose.state}
              frame={displayedThorPose.frame}
              className="w-14 h-14"
            />
          </span>
        </button>
      </div>

      {/* Hulk NPC (Right Patrol Zone — outer wrapper holds patrol X, inner button handles hover & GSAP growth) */}
      <div
        ref={hulkPosRef}
        className="pointer-events-none absolute bottom-0 left-0 z-20 flex items-end"
      >
        <button
          ref={hulkBtnRef}
          id="npc-hulk"
          type="button"
          onMouseEnter={handleHulkMouseEnter}
          onMouseLeave={handleHulkMouseLeave}
          onFocus={handleHulkFocus}
          onBlur={handleHulkBlur}
          onClick={handleHulkClick}
          style={{ transformOrigin: "bottom center" }}
          aria-label="Hulk patrolling the projects bridge — click for growth and ground smash"
          className="pointer-events-auto relative flex items-end justify-center w-16 h-16 cursor-pointer bg-transparent border-0 p-0 transition-[filter] duration-150 hover:drop-shadow-[0_0_6px_rgba(255,230,109,0.7)] focus-visible:outline-2 focus-visible:outline-pixel-yellow focus-visible:outline-offset-2"
        >
          {hulkBubble && (
            <span
              role="status"
              aria-live="polite"
              className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap bg-midnight-navy text-meadow-green border-2 border-meadow-green px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase shadow-[2px_2px_0_0_var(--rpg-shadow-color)]"
            >
              {hulkBubble}
            </span>
          )}

          <span ref={hulkFlipRef} className="npc-sprite-flip">
            <PixelSprite
              hero="hulk"
              state={displayedHulkPose.state}
              frame={displayedHulkPose.frame}
              className="w-16 h-16"
            />
          </span>
        </button>
      </div>

      {/* Pixelated plank bridge floor */}
      <div
        className="pointer-events-none absolute bottom-0 inset-x-0 h-2 pixel-bridge-planks border-y border-midnight-navy"
        aria-hidden="true"
      />
    </div>
  );
}
