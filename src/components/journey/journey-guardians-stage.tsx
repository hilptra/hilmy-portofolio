"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HeroSpriteState } from "@/components/pixel-sprites/hero-sprites";
import { PixelSprite } from "@/components/pixel-sprites/pixel-sprite";
import { useDocumentVisible } from "@/lib/motion/global-motion";
import { gsap } from "@/lib/motion/gsap";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

const VIBRANIUM_SPARKS = [
  { id: "vs1", x: -24, y: -14, color: "bg-lavender" },
  { id: "vs2", x: 24, y: -16, color: "bg-sky-blue" },
  { id: "vs3", x: -16, y: 6, color: "bg-warm-cream" },
  { id: "vs4", x: 18, y: 6, color: "bg-lavender" },
] as const;

/**
 * Captain America & Black Panther patrolling the Quest History trail in `#journey`.
 * - Captain America: click to project a rotating red-white-blue vibranium shield ring around him.
 * - Black Panther: click for an agile dash + triple vibranium claw slash & kinetic shockwave.
 */
export function JourneyGuardiansStage() {
  const stageRef = useRef<HTMLDivElement>(null);

  // Captain America refs
  const capPosRef = useRef<HTMLDivElement>(null);
  const capBtnRef = useRef<HTMLButtonElement>(null);
  const capFlipRef = useRef<HTMLSpanElement>(null);
  const shieldRingRef = useRef<SVGSVGElement>(null);
  const thrownShieldRef = useRef<SVGSVGElement>(null);

  // Black Panther refs
  const pantherPosRef = useRef<HTMLDivElement>(null);
  const pantherBtnRef = useRef<HTMLButtonElement>(null);
  const pantherFlipRef = useRef<HTMLSpanElement>(null);
  const pantherSlashRef = useRef<SVGSVGElement>(null);
  const pantherWaveRef = useRef<HTMLDivElement>(null);
  const pantherSparksRef = useRef<HTMLDivElement>(null);

  // Lifecycle & interaction refs
  const capBusyRef = useRef(false);
  const pantherBusyRef = useRef(false);
  const capTlRef = useRef<gsap.core.Timeline | null>(null);
  const pantherTlRef = useRef<gsap.core.Timeline | null>(null);
  const capBubbleTimerRef = useRef<number | null>(null);
  const pantherBubbleTimerRef = useRef<number | null>(null);
  const capPoseTimerRef = useRef<number | null>(null);
  const pantherPoseTimerRef = useRef<number | null>(null);

  const patrolRef = useRef({
    initialized: false,
    capX: 20,
    capDir: 1 as 1 | -1,
    capPauseUntil: 0,
    capHovered: false,
    capFocused: false,
    pantherX: 220,
    pantherDir: -1 as 1 | -1,
    pantherPauseUntil: 0,
    pantherHovered: false,
    pantherFocused: false,
  });

  const motionDisabled = useRpgMotionDisabled();
  const docVisible = useDocumentVisible();
  const [inView, setInView] = useState(false);

  const [capPose, setCapPose] = useState<{
    state: HeroSpriteState;
    frame: number;
  }>({ state: "walk", frame: 0 });
  const [pantherPose, setPantherPose] = useState<{
    state: HeroSpriteState;
    frame: number;
  }>({ state: "walk", frame: 0 });

  const [capBubble, setCapBubble] = useState<string | null>(null);
  const [pantherBubble, setPantherBubble] = useState<string | null>(null);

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

  useEffect(() => {
    const timelines = [capTlRef.current, pantherTlRef.current];
    for (const tl of timelines) {
      if (!tl) continue;
      if (inView && !motionDisabled) {
        tl.resume();
      } else {
        tl.pause();
      }
    }
  }, [inView, motionDisabled]);

  useEffect(() => {
    if (!motionDisabled) {
      if (capPoseTimerRef.current !== null) {
        window.clearTimeout(capPoseTimerRef.current);
        capPoseTimerRef.current = null;
      }
      if (pantherPoseTimerRef.current !== null) {
        window.clearTimeout(pantherPoseTimerRef.current);
        pantherPoseTimerRef.current = null;
      }
      return;
    }

    capTlRef.current?.kill();
    capTlRef.current = null;
    pantherTlRef.current?.kill();
    pantherTlRef.current = null;
    capBusyRef.current = false;
    pantherBusyRef.current = false;

    if (capBtnRef.current) gsap.set(capBtnRef.current, { x: 0, y: 0 });
    if (pantherBtnRef.current) gsap.set(pantherBtnRef.current, { x: 0, y: 0 });
    if (shieldRingRef.current) {
      gsap.set(shieldRingRef.current, { opacity: 0, scale: 0.7, rotation: 0 });
    }
    if (pantherSlashRef.current) {
      gsap.set(pantherSlashRef.current, { opacity: 0, scale: 0.8 });
    }
    if (pantherWaveRef.current) {
      gsap.set(pantherWaveRef.current, { opacity: 0, scale: 0.5 });
    }
    if (pantherSparksRef.current) {
      gsap.set(pantherSparksRef.current, { opacity: 0 });
    }
    if (thrownShieldRef.current) {
      gsap.set(thrownShieldRef.current, { opacity: 0, x: 0, y: 0, rotation: 0, scale: 0.7 });
    }
  }, [motionDisabled]);

  useEffect(() => {
    return () => {
      capTlRef.current?.kill();
      pantherTlRef.current?.kill();
      if (capBubbleTimerRef.current !== null) {
        window.clearTimeout(capBubbleTimerRef.current);
      }
      if (pantherBubbleTimerRef.current !== null) {
        window.clearTimeout(pantherBubbleTimerRef.current);
      }
      if (capPoseTimerRef.current !== null) {
        window.clearTimeout(capPoseTimerRef.current);
      }
      if (pantherPoseTimerRef.current !== null) {
        window.clearTimeout(pantherPoseTimerRef.current);
      }
    };
  }, []);

  // Natural independent patrol along the Journey trail
  useEffect(() => {
    const stage = stageRef.current;
    const capPos = capPosRef.current;
    const pantherPos = pantherPosRef.current;
    const capBtn = capBtnRef.current;
    const pantherBtn = pantherBtnRef.current;
    const capFlip = capFlipRef.current;
    const pantherFlip = pantherFlipRef.current;
    if (
      !stage ||
      !capPos ||
      !pantherPos ||
      !capBtn ||
      !pantherBtn ||
      !capFlip ||
      !pantherFlip
    ) {
      return;
    }

    const bounds = { capMin: 6, capMax: 120, pantherMin: 180, pantherMax: 270 };
    const measureBounds = () => {
      const w = stage.clientWidth || 340;
      const spriteW = capBtn.offsetWidth || 56;
      const capMin = 6;
      const capMax = Math.max(capMin + 28, Math.floor(w * 0.44) - spriteW);
      const pantherMax = Math.max(capMax + 24, w - spriteW - 6);
      const pantherMin = Math.max(capMax + 14, Math.floor(w * 0.56));
      bounds.capMin = capMin;
      bounds.capMax = capMax;
      bounds.pantherMin = pantherMin;
      bounds.pantherMax = pantherMax;
    };

    measureBounds();

    const p = patrolRef.current;
    if (!p.initialized) {
      p.capX = Math.min(bounds.capMax, 20);
      p.pantherX = Math.max(bounds.pantherMin, bounds.pantherMax - 20);
      p.initialized = true;
    } else {
      p.capX = Math.max(bounds.capMin, Math.min(bounds.capMax, p.capX));
      p.pantherX = Math.max(
        bounds.pantherMin,
        Math.min(bounds.pantherMax, p.pantherX),
      );
    }

    capPos.style.transform = `translate3d(${p.capX}px, 0px, 0)`;
    pantherPos.style.transform = `translate3d(${p.pantherX}px, 0px, 0)`;
    capFlip.style.transform = `scaleX(${p.capDir})`;
    pantherFlip.style.transform = `scaleX(${p.pantherDir})`;

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(() => {
        measureBounds();
        if (motionDisabled || !inView || !docVisible) {
          p.capX = Math.max(bounds.capMin, Math.min(bounds.capMax, p.capX));
          p.pantherX = Math.max(
            bounds.pantherMin,
            Math.min(bounds.pantherMax, p.pantherX),
          );
          capPos.style.transform = `translate3d(${p.capX}px, 0px, 0)`;
          pantherPos.style.transform = `translate3d(${p.pantherX}px, 0px, 0)`;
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
    let capFrameTimer = 0;
    let capStep = 0;
    let pantherFrameTimer = 0;
    let pantherStep = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const { capMin, capMax, pantherMin, pantherMax } = bounds;

      // Captain America left-zone patrol
      if (!capBusyRef.current && !p.capHovered && !p.capFocused) {
        if (now >= p.capPauseUntil) {
          p.capX += p.capDir * 40 * dt;
          if (p.capX >= capMax) {
            p.capX = capMax;
            p.capDir = -1;
            p.capPauseUntil = now + 600;
            capStep = 0;
            capFrameTimer = 0;
            setCapPose((prev) =>
              prev.state === "idle" ? prev : { ...prev, state: "idle" },
            );
          } else if (p.capX <= capMin) {
            p.capX = capMin;
            p.capDir = 1;
            p.capPauseUntil = now + 600;
            capStep = 0;
            capFrameTimer = 0;
            setCapPose((prev) =>
              prev.state === "idle" ? prev : { ...prev, state: "idle" },
            );
          } else {
            capFrameTimer += dt * 1000;
            if (capFrameTimer >= 240) {
              capFrameTimer = 0;
              capStep = (capStep + 1) % 2;
            }
            setCapPose((prev) =>
              prev.state === "walk" ? prev : { state: "walk", frame: 0 },
            );
          }
          const capBobY = now < p.capPauseUntil ? 0 : capStep === 0 ? -1 : 0.7;
          capPos.style.transform = `translate3d(${p.capX}px, 0px, 0)`;
          capFlip.style.transform = `scaleX(${p.capDir}) translateY(${capBobY}px)`;
        }
      }

      // Black Panther right-zone patrol
      if (!pantherBusyRef.current && !p.pantherHovered && !p.pantherFocused) {
        if (now >= p.pantherPauseUntil) {
          p.pantherX += p.pantherDir * 48 * dt;
          if (p.pantherX >= pantherMax) {
            p.pantherX = pantherMax;
            p.pantherDir = -1;
            p.pantherPauseUntil = now + 520;
            pantherStep = 0;
            pantherFrameTimer = 0;
            setPantherPose((prev) =>
              prev.state === "idle" ? prev : { ...prev, state: "idle" },
            );
          } else if (p.pantherX <= pantherMin) {
            p.pantherX = pantherMin;
            p.pantherDir = 1;
            p.pantherPauseUntil = now + 520;
            pantherStep = 0;
            pantherFrameTimer = 0;
            setPantherPose((prev) =>
              prev.state === "idle" ? prev : { ...prev, state: "idle" },
            );
          } else {
            pantherFrameTimer += dt * 1000;
            if (pantherFrameTimer >= 200) {
              pantherFrameTimer = 0;
              pantherStep = (pantherStep + 1) % 2;
            }
            setPantherPose((prev) =>
              prev.state === "walk" ? prev : { state: "walk", frame: 0 },
            );
          }
          const pantherBobY =
            now < p.pantherPauseUntil ? 0 : pantherStep === 0 ? -1 : 0.7;
          pantherPos.style.transform = `translate3d(${p.pantherX}px, 0px, 0)`;
          pantherFlip.style.transform = `scaleX(${p.pantherDir}) translateY(${pantherBobY}px)`;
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

  const showCapBubble = useCallback((text: string, durationMs = 1500) => {
    setCapBubble(text);
    if (capBubbleTimerRef.current !== null) {
      window.clearTimeout(capBubbleTimerRef.current);
    }
    capBubbleTimerRef.current = window.setTimeout(() => {
      setCapBubble(null);
      capBubbleTimerRef.current = null;
    }, durationMs);
  }, []);

  const showPantherBubble = useCallback((text: string, durationMs = 1500) => {
    setPantherBubble(text);
    if (pantherBubbleTimerRef.current !== null) {
      window.clearTimeout(pantherBubbleTimerRef.current);
    }
    pantherBubbleTimerRef.current = window.setTimeout(() => {
      setPantherBubble(null);
      pantherBubbleTimerRef.current = null;
    }, durationMs);
  }, []);

  // Hover handlers matching LivingNpc
  const handleCapMouseEnter = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const p = patrolRef.current;
      const btn = capBtnRef.current;
      p.capHovered = true;
      if (btn && !capBusyRef.current) {
        const r = btn.getBoundingClientRect();
        p.capDir = event.clientX < r.left + r.width / 2 ? -1 : 1;
        if (capFlipRef.current) {
          capFlipRef.current.style.transform = `scaleX(${p.capDir})`;
        }
        setCapPose({ state: "idle", frame: 0 });
      }
      if (!capBusyRef.current) {
        showCapBubble("ON YOUR LEFT!", 1100);
      }
    },
    [showCapBubble],
  );

  const handleCapMouseLeave = useCallback(() => {
    const p = patrolRef.current;
    p.capHovered = false;
    if (!capBusyRef.current && !p.capFocused && !motionDisabled) {
      setCapPose((prev) => ({ state: "walk", frame: prev.frame }));
    }
  }, [motionDisabled]);

  const handleCapFocus = useCallback(
    (event: React.FocusEvent<HTMLButtonElement>) => {
      if (!event.currentTarget.matches(":focus-visible")) return;
      patrolRef.current.capFocused = true;
      if (!capBusyRef.current) {
        setCapPose({ state: "idle", frame: 0 });
        showCapBubble("ON YOUR LEFT!", 1100);
      }
    },
    [showCapBubble],
  );

  const handleCapBlur = useCallback(() => {
    const p = patrolRef.current;
    p.capFocused = false;
    if (!capBusyRef.current && !p.capHovered && !motionDisabled) {
      setCapPose((prev) => ({ state: "walk", frame: prev.frame }));
    }
  }, [motionDisabled]);

  const handlePantherMouseEnter = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const p = patrolRef.current;
      const btn = pantherBtnRef.current;
      p.pantherHovered = true;
      if (btn && !pantherBusyRef.current) {
        const r = btn.getBoundingClientRect();
        p.pantherDir = event.clientX < r.left + r.width / 2 ? -1 : 1;
        if (pantherFlipRef.current) {
          pantherFlipRef.current.style.transform = `scaleX(${p.pantherDir})`;
        }
        setPantherPose({ state: "idle", frame: 0 });
      }
      if (!pantherBusyRef.current) {
        showPantherBubble("WAKANDA FOREVER!", 1100);
      }
    },
    [showPantherBubble],
  );

  const handlePantherMouseLeave = useCallback(() => {
    const p = patrolRef.current;
    p.pantherHovered = false;
    if (!pantherBusyRef.current && !p.pantherFocused && !motionDisabled) {
      setPantherPose((prev) => ({ state: "walk", frame: prev.frame }));
    }
  }, [motionDisabled]);

  const handlePantherFocus = useCallback(
    (event: React.FocusEvent<HTMLButtonElement>) => {
      if (!event.currentTarget.matches(":focus-visible")) return;
      patrolRef.current.pantherFocused = true;
      if (!pantherBusyRef.current) {
        setPantherPose({ state: "idle", frame: 0 });
        showPantherBubble("WAKANDA FOREVER!", 1100);
      }
    },
    [showPantherBubble],
  );

  const handlePantherBlur = useCallback(() => {
    const p = patrolRef.current;
    p.pantherFocused = false;
    if (!pantherBusyRef.current && !p.pantherHovered && !motionDisabled) {
      setPantherPose((prev) => ({ state: "walk", frame: prev.frame }));
    }
  }, [motionDisabled]);

  // Captain America click: shield aura ring + spinning vibranium shield throw & boomerang return
  const handleCapClick = useCallback(() => {
    if (capBusyRef.current) return;

    showCapBubble("SHIELD THROW!", 1700);

    if (motionDisabled) {
      setCapPose({ state: "special", frame: 0 });
      if (capPoseTimerRef.current !== null) {
        window.clearTimeout(capPoseTimerRef.current);
      }
      capPoseTimerRef.current = window.setTimeout(() => {
        capPoseTimerRef.current = null;
        setCapPose({ state: "idle", frame: 0 });
      }, 900);
      return;
    }

    const capBtn = capBtnRef.current;
    const shieldRing = shieldRingRef.current;
    const thrownShield = thrownShieldRef.current;
    const stage = stageRef.current;
    if (!capBtn || !shieldRing) return;

    const dir = patrolRef.current.capDir;
    const maxThrow = stage ? Math.max(64, Math.min(130, stage.clientWidth * 0.28)) : 100;
    const throwDx = dir * maxThrow;

    capBusyRef.current = true;
    capTlRef.current?.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        capTlRef.current = null;
        capBusyRef.current = false;
        patrolRef.current.capPauseUntil = performance.now() + 250;
        gsap.set(shieldRing, { opacity: 0, scale: 0.7, rotation: 0 });
        if (thrownShield) {
          gsap.set(thrownShield, {
            opacity: 0,
            x: 0,
            y: 0,
            rotation: 0,
            scale: 0.7,
          });
        }
        setCapPose({
          state:
            patrolRef.current.capHovered || patrolRef.current.capFocused
              ? "idle"
              : "walk",
          frame: 0,
        });
      },
    });
    capTlRef.current = tl;

    tl.call(() => {
      setCapPose({ state: "special", frame: 0 });
    })
      .to(capBtn, { y: -4, duration: 0.14, ease: "power1.out" })
      .fromTo(
        shieldRing,
        { opacity: 0, scale: 0.55, rotation: -30 },
        { opacity: 0.9, scale: 0.95, rotation: 0, duration: 0.18, ease: "back.out(1.6)" },
        "<",
      )
      .to(shieldRing, {
        opacity: 0,
        scale: 1.15,
        rotation: 120,
        duration: 0.2,
        ease: "power2.out",
      });

    if (thrownShield) {
      tl.fromTo(
        thrownShield,
        { opacity: 0, x: dir * 6, y: 0, scale: 0.75, rotation: 0 },
        {
          opacity: 1,
          x: throwDx,
          y: -12,
          scale: 1.05,
          rotation: dir * 540,
          duration: 0.42,
          ease: "power2.out",
        },
        "-=0.14",
      )
        .to(thrownShield, {
          x: throwDx + dir * 10,
          y: -6,
          rotation: dir * 720,
          duration: 0.1,
          ease: "sine.inOut",
        })
        .to(thrownShield, {
          x: dir * 6,
          y: 0,
          scale: 0.85,
          rotation: dir * 1260,
          duration: 0.42,
          ease: "power2.in",
        })
        .to(thrownShield, { opacity: 0, scale: 0.6, duration: 0.1 });
    }

    tl.to(capBtn, { y: 0, duration: 0.18, ease: "power2.out" }, "-=0.14");
  }, [motionDisabled, showCapBubble]);

  // Black Panther click: agile dash + vibranium purple kinetic wave & triple claw slash
  const handlePantherClick = useCallback(() => {
    if (pantherBusyRef.current) return;

    showPantherBubble("VIBRANIUM SURGE!", 1700);

    if (motionDisabled) {
      setPantherPose({ state: "special", frame: 0 });
      if (pantherPoseTimerRef.current !== null) {
        window.clearTimeout(pantherPoseTimerRef.current);
      }
      pantherPoseTimerRef.current = window.setTimeout(() => {
        pantherPoseTimerRef.current = null;
        setPantherPose({ state: "idle", frame: 0 });
      }, 900);
      return;
    }

    const pantherBtn = pantherBtnRef.current;
    const slash = pantherSlashRef.current;
    const wave = pantherWaveRef.current;
    const sparks = pantherSparksRef.current;
    if (!pantherBtn || !slash || !wave || !sparks) return;

    pantherBusyRef.current = true;
    pantherTlRef.current?.kill();

    const stageW = stageRef.current?.clientWidth || 340;
    const spriteW = pantherBtn.offsetWidth || 56;
    const capMax = Math.max(6 + 28, Math.floor(stageW * 0.44) - spriteW);
    const pantherMax = Math.max(capMax + 24, stageW - spriteW - 6);
    const pantherMin = Math.max(capMax + 14, Math.floor(stageW * 0.56));
    const dir = patrolRef.current.pantherDir;
    const currentX = patrolRef.current.pantherX;
    const clampedTargetX = Math.max(
      pantherMin,
      Math.min(pantherMax, currentX + dir * 24),
    );
    const dashDist = clampedTargetX - currentX;
    const sparkNodes = sparks.querySelectorAll<HTMLElement>("[data-vspark]");

    const tl = gsap.timeline({
      onComplete: () => {
        pantherTlRef.current = null;
        pantherBusyRef.current = false;
        patrolRef.current.pantherPauseUntil = performance.now() + 250;
        gsap.set([slash, wave, sparks], { opacity: 0 });
        setPantherPose({
          state:
            patrolRef.current.pantherHovered || patrolRef.current.pantherFocused
              ? "idle"
              : "walk",
          frame: 0,
        });
      },
    });
    pantherTlRef.current = tl;

    tl.call(() => {
      setPantherPose({ state: "run", frame: 0 });
    })
      // Agile leap forward
      .to(pantherBtn, {
        x: dashDist,
        y: -8,
        duration: 0.18,
        ease: "power2.out",
      })
      .call(() => {
        setPantherPose({ state: "special", frame: 0 });
      })
      // Triple Vibranium Claw Slash + Kinetic Shockwave Ring
      .fromTo(
        slash,
        { opacity: 0, scale: 0.65, rotation: dir * -12 },
        { opacity: 1, scale: 1.1, rotation: 0, duration: 0.18, ease: "power3.out" },
      )
      .fromTo(
        wave,
        { opacity: 0.95, scale: 0.4 },
        { opacity: 0, scale: 1.9, duration: 0.52, ease: "power2.out" },
        "<",
      )
      .fromTo(
        sparks,
        { opacity: 1 },
        { opacity: 0, duration: 0.45, ease: "power2.out" },
        "<",
      )
      .fromTo(
        sparkNodes,
        { x: 0, y: 0 },
        {
          x: (i) => VIBRANIUM_SPARKS[i]?.x ?? 0,
          y: (i) => VIBRANIUM_SPARKS[i]?.y ?? -12,
          duration: 0.42,
          ease: "power2.out",
        },
        "<",
      )
      .to(slash, {
        opacity: 0,
        scale: 1.25,
        duration: 0.24,
        ease: "power1.out",
      })
      // Land back cleanly
      .to(
        pantherBtn,
        {
          x: 0,
          y: 0,
          duration: 0.28,
          ease: "power2.inOut",
        },
        "-=0.12",
      );
  }, [motionDisabled, showPantherBubble]);

  const displayedCapPose =
    motionDisabled && capPose.state !== "special"
      ? { state: "idle" as const, frame: 0 }
      : capPose;
  const displayedPantherPose =
    motionDisabled && pantherPose.state !== "special"
      ? { state: "idle" as const, frame: 0 }
      : pantherPose;

  return (
    <div
      ref={stageRef}
      id="journey-guardians-stage"
      className="pointer-events-none relative h-16 w-full mb-gutter-lg z-20"
    >
      {/* Captain America (Left Trail Patrol + Rotating Shield Ring) */}
      <div
        ref={capPosRef}
        className="pointer-events-none absolute bottom-0 left-0 z-20 flex items-end"
      >
        {capBubble && (
          <span
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap bg-midnight-navy text-sky-blue border-2 border-sky-blue px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase shadow-[2px_2px_0_0_var(--rpg-shadow-color)]"
          >
            {capBubble}
          </span>
        )}

        <button
          ref={capBtnRef}
          id="npc-cap-journey"
          type="button"
          onMouseEnter={handleCapMouseEnter}
          onMouseLeave={handleCapMouseLeave}
          onFocus={handleCapFocus}
          onBlur={handleCapBlur}
          onClick={handleCapClick}
          aria-label="Captain America patrolling Quest History — click to activate shield ring"
          className="pointer-events-auto relative flex items-end justify-center w-14 h-14 cursor-pointer bg-transparent border-0 p-0 transition-[filter] duration-150 hover:drop-shadow-[0_0_6px_rgba(255,230,109,0.7)] focus-visible:outline-2 focus-visible:outline-pixel-yellow focus-visible:outline-offset-2"
        >
          {/* Concentric Red-White-Blue Shield Energy Ring around Captain America */}
          <svg
            ref={shieldRingRef}
            viewBox="0 0 80 80"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 w-20 h-20 opacity-0 drop-shadow-[0_0_8px_rgba(116,192,252,0.75)]"
          >
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="none"
              stroke="#FF6B6B"
              strokeWidth="3"
              strokeDasharray="10 5"
            />
            <circle
              cx="40"
              cy="40"
              r="31"
              fill="none"
              stroke="#FFF4DC"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <circle
              cx="40"
              cy="40"
              r="26"
              fill="none"
              stroke="#74C0FC"
              strokeWidth="2.5"
            />
          </svg>

          <span ref={capFlipRef} className="npc-sprite-flip">
            <PixelSprite
              hero="cap"
              state={displayedCapPose.state}
              frame={displayedCapPose.frame}
              className="w-14 h-14"
            />
          </span>

          {/* Thrown Spinning Vibranium Shield */}
          <svg
            ref={thrownShieldRef}
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 w-7 h-7 opacity-0 drop-shadow-[0_0_8px_rgba(116,192,252,0.85)]"
          >
            <circle cx="12" cy="12" r="11" fill="#E11D48" stroke="#0D1024" strokeWidth="1.5" />
            <circle cx="12" cy="12" r="8" fill="#FFF4DC" />
            <circle cx="12" cy="12" r="5.5" fill="#E11D48" />
            <circle cx="12" cy="12" r="3.4" fill="#2563EB" />
            <path
              d="M12 9.2l.75 1.85 1.95.15-1.5 1.25.48 1.9L12 13.3l-1.68 1.05.48-1.9-1.5-1.25 1.95-.15z"
              fill="#FFF4DC"
            />
          </svg>
        </button>
      </div>

      {/* Black Panther (Right Trail Patrol + Vibranium Claw Slash & Kinetic Wave) */}
      <div
        ref={pantherPosRef}
        className="pointer-events-none absolute bottom-0 left-0 z-20 flex items-end"
      >
        {pantherBubble && (
          <span
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap bg-midnight-navy text-lavender border-2 border-lavender px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase shadow-[2px_2px_0_0_var(--rpg-shadow-color)]"
          >
            {pantherBubble}
          </span>
        )}

        <button
          ref={pantherBtnRef}
          id="npc-panther-journey"
          type="button"
          onMouseEnter={handlePantherMouseEnter}
          onMouseLeave={handlePantherMouseLeave}
          onFocus={handlePantherFocus}
          onBlur={handlePantherBlur}
          onClick={handlePantherClick}
          aria-label="Black Panther patrolling Quest History — click for vibranium claw slash"
          className="pointer-events-auto relative flex items-end justify-center w-14 h-14 cursor-pointer bg-transparent border-0 p-0 transition-[filter] duration-150 hover:drop-shadow-[0_0_6px_rgba(177,151,252,0.85)] focus-visible:outline-2 focus-visible:outline-pixel-yellow focus-visible:outline-offset-2"
        >
          {/* Vibranium Kinetic Pulse Ring */}
          <div
            ref={pantherWaveRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-lavender bg-lavender/20 opacity-0 shadow-[0_0_12px_rgba(177,151,252,0.75)]"
          />

          {/* Triple Diagonal Vibranium Claw Slash */}
          <svg
            ref={pantherSlashRef}
            viewBox="0 0 64 64"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 w-18 h-18 opacity-0 drop-shadow-[0_0_8px_rgba(177,151,252,0.9)]"
          >
            <path
              d="M12 18 L46 42 M18 12 L52 36 M8 26 L40 50"
              fill="none"
              stroke="#B197FC"
              strokeWidth="4"
              strokeLinecap="square"
            />
            <path
              d="M12 18 L46 42 M18 12 L52 36 M8 26 L40 50"
              fill="none"
              stroke="#FFF4DC"
              strokeWidth="1.5"
              strokeLinecap="square"
            />
          </svg>

          {/* Vibranium Energy Sparks */}
          <div
            ref={pantherSparksRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 opacity-0"
          >
            {VIBRANIUM_SPARKS.map((spark) => (
              <span
                key={spark.id}
                data-vspark
                className={`absolute w-1.5 h-1.5 ${spark.color}`}
              />
            ))}
          </div>

          <span ref={pantherFlipRef} className="npc-sprite-flip">
            <PixelSprite
              hero="panther"
              state={displayedPantherPose.state}
              frame={displayedPantherPose.frame}
              className="w-14 h-14"
            />
          </span>
        </button>
      </div>

      {/* Forest cobble trail floor */}
      <div
        className="pointer-events-none absolute bottom-0 inset-x-0 h-2 pixel-cobble-path border-y border-midnight-navy"
        aria-hidden="true"
      />
    </div>
  );
}
