"use client";

import { useEffect, useRef, useState } from "react";
import type { HeroSpriteState } from "@/components/pixel-sprites/hero-sprites";
import { PixelSprite } from "@/components/pixel-sprites/pixel-sprite";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useDocumentVisible } from "@/lib/motion/global-motion";
import { gsap } from "@/lib/motion/gsap";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

const MAGIC_SPARKS = [
  { id: "lm1", x: -20, y: -16, color: "bg-meadow-green" },
  { id: "lm2", x: 22, y: -14, color: "bg-pixel-yellow" },
  { id: "lm3", x: -14, y: 8, color: "bg-turquoise" },
  { id: "lm4", x: 18, y: 8, color: "bg-meadow-green" },
] as const;

/**
 * Interactive Marvel pixel-art duo for the Certification section:
 * - Vision: continuous sinusoidal idle flight + horizontal drift, cape tilt, Mind Stone pulse;
 *   click to take off, fly forward, charge, fire golden Mind Stone Beam, and fly back.
 * - Loki: idle pacing + green magic spark;
 *   click to cast Illusion Trick with delayed clone, short teleport, and green magic particles.
 */
export function CertificationHeroesStage() {
  const { t } = useTranslations();
  const stageRef = useRef<HTMLDivElement>(null);

  // Vision refs
  const visionPosRef = useRef<HTMLDivElement>(null);
  const visionFlipRef = useRef<HTMLSpanElement>(null);
  const visionCapeRef = useRef<HTMLSpanElement>(null);
  const visionStoneRef = useRef<HTMLSpanElement>(null);
  const visionChargeRef = useRef<HTMLSpanElement>(null);
  const visionBeamRef = useRef<HTMLDivElement>(null);

  // Loki refs
  const lokiPosRef = useRef<HTMLDivElement>(null);
  const lokiFlipRef = useRef<HTMLSpanElement>(null);
  const lokiCloneRef = useRef<HTMLDivElement>(null);
  const lokiSparksRef = useRef<HTMLDivElement>(null);

  // Lifecycle & simulation refs
  const visionBusyRef = useRef(false);
  const lokiBusyRef = useRef(false);
  const visionTlRef = useRef<gsap.core.Timeline | null>(null);
  const lokiTlRef = useRef<gsap.core.Timeline | null>(null);
  const visionBubbleTimerRef = useRef<number | null>(null);
  const lokiBubbleTimerRef = useRef<number | null>(null);
  const reducedTimersRef = useRef<number[]>([]);

  const simRef = useRef({
    initialized: false,
    visionX: 20,
    visionY: -8,
    visionDir: 1 as 1 | -1,
    visionPhase: 0,
    visionHovered: false,
    lokiX: 220,
    lokiDir: -1 as 1 | -1,
    lokiPhase: 0,
    lokiPauseUntil: 0,
    lokiHovered: false,
  });

  const motionDisabled = useRpgMotionDisabled();
  const docVisible = useDocumentVisible();
  const [inView, setInView] = useState(false);

  const [visionPose, setVisionPose] = useState<{
    state: HeroSpriteState;
    frame: number;
  }>({ state: "idle", frame: 0 });
  const [lokiPose, setLokiPose] = useState<{
    state: HeroSpriteState;
    frame: number;
  }>({ state: "walk", frame: 0 });

  const [visionBubble, setVisionBubble] = useState<string | null>(null);
  const [lokiBubble, setLokiBubble] = useState<string | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.08 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Cleanup timelines and timers on unmount
  useEffect(() => {
    const timers = reducedTimersRef.current;
    return () => {
      visionTlRef.current?.kill();
      lokiTlRef.current?.kill();
      if (visionBubbleTimerRef.current !== null) {
        window.clearTimeout(visionBubbleTimerRef.current);
      }
      if (lokiBubbleTimerRef.current !== null) {
        window.clearTimeout(lokiBubbleTimerRef.current);
      }
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  // Initial placement + IntersectionObserver-gated rAF loop for idle flight & pacing
  useEffect(() => {
    const stage = stageRef.current;
    const visionPos = visionPosRef.current;
    const lokiPos = lokiPosRef.current;
    if (!stage || !visionPos || !lokiPos) return;

    const sim = simRef.current;
    const heroW = 56;
    const pad = 12;
    const bounds = {
      curMaxX: pad,
      visionMinX: pad,
      visionMaxX: pad + 44,
      lokiMinX: pad + 24,
      lokiMaxX: pad + 44,
    };

    const measureBounds = () => {
      const curMaxX = Math.max(pad, stage.clientWidth - heroW - pad);
      const midX = curMaxX * 0.5;
      const visionMinX = pad;
      const visionMaxX = Math.max(visionMinX + 44, midX - 24);
      const lokiMinX = Math.min(curMaxX - 44, midX + 24);
      const lokiMaxX = curMaxX;
      bounds.curMaxX = curMaxX;
      bounds.visionMinX = visionMinX;
      bounds.visionMaxX = visionMaxX;
      bounds.lokiMinX = lokiMinX;
      bounds.lokiMaxX = lokiMaxX;
    };

    const stageWidth = stage.clientWidth;
    measureBounds();

    if (!sim.initialized) {
      sim.visionX = Math.max(pad, Math.min(24, stageWidth * 0.08));
      sim.lokiX = Math.max(sim.visionX + 96, stageWidth - heroW - pad);
      sim.initialized = true;
    }

    const applyStaticTransforms = () => {
      const maxX = bounds.curMaxX;
      sim.visionX = Math.max(pad, Math.min(sim.visionX, maxX));
      sim.lokiX = Math.max(pad, Math.min(sim.lokiX, maxX));
      visionPos.style.transform = `translate3d(${sim.visionX}px, ${motionDisabled ? 0 : sim.visionY}px, 0)`;
      lokiPos.style.transform = `translate3d(${sim.lokiX}px, 0px, 0)`;
      if (visionFlipRef.current) {
        visionFlipRef.current.style.transform = `scaleX(${sim.visionDir})`;
      }
      if (lokiFlipRef.current) {
        lokiFlipRef.current.style.transform = `scaleX(${sim.lokiDir})`;
      }
    };

    applyStaticTransforms();

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(() => {
        measureBounds();
        if (motionDisabled || !inView || !docVisible) {
          applyStaticTransforms();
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
    let lokiStep = 0;
    let lokiStepTimer = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const { visionMinX, visionMaxX, lokiMinX, lokiMaxX } = bounds;

      // Vision continuous idle flight (sinusoidal float + gentle horizontal drift + cape tilt)
      if (!visionBusyRef.current) {
        sim.visionPhase += dt * 3.1;
        if (!sim.visionHovered) {
          sim.visionX += sim.visionDir * 24 * dt;
          if (sim.visionX >= visionMaxX) {
            sim.visionX = visionMaxX;
            sim.visionDir = -1;
          } else if (sim.visionX <= visionMinX) {
            sim.visionX = visionMinX;
            sim.visionDir = 1;
          }
        }
        sim.visionY = -8 + Math.sin(sim.visionPhase) * 4;

        visionPos.style.transform = `translate3d(${sim.visionX.toFixed(2)}px, ${sim.visionY.toFixed(2)}px, 0)`;
        if (visionFlipRef.current) {
          visionFlipRef.current.style.transform = `scaleX(${sim.visionDir})`;
        }
        if (visionCapeRef.current) {
          const tilt = sim.visionDir * -6 + Math.cos(sim.visionPhase) * 3;
          visionCapeRef.current.style.transform = `rotate(${tilt.toFixed(1)}deg)`;
        }
        if (visionStoneRef.current) {
          const stoneOpacity = 0.45 + 0.45 * (0.5 + 0.5 * Math.sin(sim.visionPhase * 1.4));
          visionStoneRef.current.style.opacity = stoneOpacity.toFixed(2);
        }
      }

      // Loki idle pacing + subtle cape bob
      if (!lokiBusyRef.current) {
        sim.lokiPhase += dt * 2.6;
        const paused = sim.lokiHovered || now < sim.lokiPauseUntil;
        if (!paused) {
          sim.lokiX += sim.lokiDir * 26 * dt;
          if (sim.lokiX >= lokiMaxX) {
            sim.lokiX = lokiMaxX;
            sim.lokiDir = -1;
            sim.lokiPauseUntil = now + 900;
          } else if (sim.lokiX <= lokiMinX) {
            sim.lokiX = lokiMinX;
            sim.lokiDir = 1;
            sim.lokiPauseUntil = now + 900;
          }
        }
        lokiPos.style.transform = `translate3d(${sim.lokiX.toFixed(2)}px, 0px, 0)`;
        if (!paused) {
          lokiStepTimer += dt * 1000;
          if (lokiStepTimer >= 320) {
            lokiStepTimer = 0;
            lokiStep = (lokiStep + 1) % 2;
          }
        } else {
          lokiStep = 0;
          lokiStepTimer = 0;
        }
        const lokiBobY = paused ? 0 : lokiStep === 0 ? -1 : 0.7;
        if (lokiFlipRef.current) {
          lokiFlipRef.current.style.transform = `scaleX(${sim.lokiDir}) translateY(${lokiBobY}px)`;
        }

        const nextState: HeroSpriteState = paused ? "idle" : "walk";
        setLokiPose((prev) =>
          prev.state === nextState ? prev : { state: nextState, frame: 0 },
        );
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
    };
  }, [motionDisabled, inView, docVisible]);

  function showVisionCue(text: string, ms = 1400) {
    setVisionBubble(text);
    if (visionBubbleTimerRef.current !== null) {
      window.clearTimeout(visionBubbleTimerRef.current);
    }
    visionBubbleTimerRef.current = window.setTimeout(() => {
      setVisionBubble(null);
      visionBubbleTimerRef.current = null;
    }, ms);
  }

  function showLokiCue(text: string, ms = 1400) {
    setLokiBubble(text);
    if (lokiBubbleTimerRef.current !== null) {
      window.clearTimeout(lokiBubbleTimerRef.current);
    }
    lokiBubbleTimerRef.current = window.setTimeout(() => {
      setLokiBubble(null);
      lokiBubbleTimerRef.current = null;
    }, ms);
  }

  function triggerVision() {
    if (visionBusyRef.current) return;

    const stage = stageRef.current;
    const visionPos = visionPosRef.current;
    const charge = visionChargeRef.current;
    const beam = visionBeamRef.current;
    if (!stage || !visionPos) return;

    showVisionCue(t.sectionHeroes.visionSpecial, 1500);

    if (motionDisabled) {
      visionBusyRef.current = true;
      setVisionPose({ state: "special", frame: 1 });
      const tid = window.setTimeout(() => {
        setVisionPose({ state: "idle", frame: 0 });
        visionBusyRef.current = false;
      }, 900);
      reducedTimersRef.current.push(tid);
      return;
    }

    visionBusyRef.current = true;
    const sim = simRef.current;
    const startX = sim.visionX;
    const startY = sim.visionY;
    const maxFlightX = Math.max(startX + 40, stage.clientWidth * 0.45);
    const flyX = Math.min(maxFlightX, startX + 115);

    setVisionPose({ state: "special", frame: 1 });
    if (visionFlipRef.current) {
      visionFlipRef.current.style.transform = "scaleX(1)";
    }

    visionTlRef.current?.kill();
    const tl = gsap.timeline({
      onComplete: () => {
        sim.visionX = startX;
        sim.visionY = startY;
        setVisionPose({ state: "idle", frame: 0 });
        if (visionCapeRef.current) {
          gsap.set(visionCapeRef.current, { rotate: 0 });
        }
        if (charge) gsap.set(charge, { opacity: 0, scale: 0.4 });
        if (beam) gsap.set(beam, { opacity: 0, scaleX: 0 });
        visionBusyRef.current = false;
      },
    });
    visionTlRef.current = tl;

    // 1. Take-off & forward-upward flight trajectory
    tl.to(visionPos, {
      x: startX + 24,
      y: -30,
      duration: 0.22,
      ease: "power2.out",
    })
      .to(
        visionCapeRef.current,
        { rotate: -14, duration: 0.22, ease: "power2.out" },
        "<",
      )
      .to(visionPos, {
        x: flyX,
        y: -24,
        duration: 0.34,
        ease: "sine.inOut",
      });

    // 2. Mind Stone charge
    if (charge) {
      tl.fromTo(
        charge,
        { opacity: 0, scale: 0.4 },
        { opacity: 1, scale: 1.5, duration: 0.22, ease: "power2.out" },
      );
    }

    // 3. Fire golden Mind Stone Beam
    if (beam) {
      tl.fromTo(
        beam,
        { opacity: 0, scaleX: 0 },
        {
          opacity: 1,
          scaleX: 1,
          duration: 0.16,
          ease: "power3.out",
          transformOrigin: "left center",
        },
      )
        .to(beam, { opacity: 0.95, duration: 0.26 })
        .to(beam, { opacity: 0, scaleX: 0.2, duration: 0.16, ease: "power2.in" });
    }

    if (charge) {
      tl.to(charge, { opacity: 0, scale: 0.5, duration: 0.16 }, "<");
    }

    // 4. Return flight to initial idle position
    tl.call(() => {
      if (visionFlipRef.current) {
        visionFlipRef.current.style.transform = "scaleX(-1)";
      }
    })
      .to(visionCapeRef.current, { rotate: 12, duration: 0.15 })
      .to(visionPos, {
        x: startX,
        y: startY,
        duration: 0.38,
        ease: "sine.inOut",
      })
      .call(() => {
        if (visionFlipRef.current) {
          visionFlipRef.current.style.transform = `scaleX(${sim.visionDir})`;
        }
      });
  }

  function triggerLoki() {
    if (lokiBusyRef.current) return;

    const stage = stageRef.current;
    const lokiPos = lokiPosRef.current;
    const clone = lokiCloneRef.current;
    const sparks = lokiSparksRef.current;
    if (!stage || !lokiPos) return;

    showLokiCue(t.sectionHeroes.lokiSpecial, 1500);

    if (motionDisabled) {
      lokiBusyRef.current = true;
      setLokiPose({ state: "special", frame: 1 });
      const tid = window.setTimeout(() => {
        setLokiPose({ state: "walk", frame: 0 });
        lokiBusyRef.current = false;
      }, 900);
      reducedTimersRef.current.push(tid);
      return;
    }

    lokiBusyRef.current = true;
    const sim = simRef.current;
    const startX = sim.lokiX;
    const pad = 12;
    const maxX = Math.max(pad, stage.clientWidth - 56 - pad);
    const teleportX =
      startX - 72 >= stage.clientWidth * 0.5 ? startX - 72 : Math.min(maxX, startX + 64);

    setLokiPose({ state: "special", frame: 1 });

    lokiTlRef.current?.kill();
    const tl = gsap.timeline({
      onComplete: () => {
        sim.lokiX = startX;
        gsap.set(lokiPos, { x: startX, y: 0, opacity: 1 });
        if (clone) gsap.set(clone, { opacity: 0, x: 0, y: 0 });
        if (sparks) gsap.set(sparks, { opacity: 0 });
        setLokiPose({ state: "walk", frame: 0 });
        lokiBusyRef.current = false;
      },
    });
    lokiTlRef.current = tl;

    // 1. Cast pose
    tl.to(lokiPos, { y: -4, duration: 0.16, ease: "power2.out" });

    // 2. Spawn duplicate illusion alongside Loki
    if (clone) {
      tl.fromTo(
        clone,
        { opacity: 0, x: -24, y: 0 },
        { opacity: 0.65, x: -40, y: -4, duration: 0.22, ease: "power2.out" },
      );
    }

    // 3. Green magic particles + short teleport
    if (sparks) {
      tl.fromTo(
        sparks,
        { opacity: 0, scale: 0.6 },
        { opacity: 1, scale: 1.2, duration: 0.18, ease: "power2.out" },
        "<",
      );
    }

    tl.to(lokiPos, { opacity: 0.15, duration: 0.12 })
      .set(lokiPos, { x: teleportX, y: -6 })
      .to(lokiPos, { opacity: 1, y: 0, duration: 0.18, ease: "power2.out" });

    // 4. Duplicate follows with slight delay then vanishes
    if (clone) {
      tl.to(
        clone,
        { x: teleportX - startX - 36, y: -2, duration: 0.24, ease: "sine.inOut" },
        "-=0.14",
      ).to(clone, { opacity: 0, duration: 0.2, ease: "power2.in" });
    }

    if (sparks) {
      tl.to(sparks, { opacity: 0, duration: 0.2 }, "<");
    }

    // 5. Return smoothly to startX
    tl.to(lokiPos, {
      x: startX,
      y: 0,
      duration: 0.34,
      ease: "sine.inOut",
    });
  }

  return (
    <div
      ref={stageRef}
      className="relative h-20 sm:h-24 w-full -mb-1.5 select-none"
      aria-label="Certification Guardians"
    >
      {/* 3. Vision — Mind Stone Beam */}
      <div
        ref={visionPosRef}
        className="absolute bottom-0 left-0 will-change-transform"
      >
        <button
          type="button"
          onClick={triggerVision}
          onMouseEnter={() => {
            simRef.current.visionHovered = true;
          }}
          onMouseLeave={() => {
            simRef.current.visionHovered = false;
          }}
          aria-label={t.sectionHeroes.visionAria}
          className="group relative inline-flex w-14 h-14 items-end justify-center rounded-sm cursor-pointer transition-[filter] duration-150 motion-reduce:transition-none hover:drop-shadow-[0_0_6px_rgba(255,230,109,0.7)] focus-visible:drop-shadow-[0_0_6px_rgba(255,230,109,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-7 left-0 whitespace-nowrap rounded-xs border px-2 py-0.5 font-label text-[10px] font-semibold rpg-shadow transition-opacity duration-150 ${
              visionBubble
                ? "opacity-100 border-pixel-yellow bg-midnight-navy text-pixel-yellow"
                : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 border-meadow-green bg-midnight-navy text-warm-cream"
            }`}
          >
            {visionBubble ?? t.sectionHeroes.visionHover}
          </span>

          {/* Cape trail accent following movement */}
          <span
            ref={visionCapeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 bottom-2 top-5 rounded-xs bg-pixel-yellow/15 origin-top"
          />

          {/* Mind Stone idle glow & charge ring */}
          <span
            ref={visionStoneRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 size-2 rounded-full bg-pixel-yellow opacity-60"
          />
          <span
            ref={visionChargeRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 size-4 rounded-full border-2 border-pixel-yellow opacity-0 shadow-[0_0_10px_rgba(255,230,109,0.9)]"
          />

          {/* Golden Mind Stone Beam */}
          <div
            ref={visionBeamRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-full top-3 ml-0.5 flex items-center opacity-0"
          >
            <span className="h-2 w-24 sm:w-36 rounded-xs bg-pixel-yellow shadow-[0_0_12px_rgba(255,230,109,0.95)]" />
            <span className="size-3 rounded-full bg-warm-cream -ml-1.5" />
          </div>

          <span ref={visionFlipRef} className="inline-flex items-center justify-center">
            <PixelSprite
              hero="vision"
              state={visionPose.state}
              frame={visionPose.frame}
              className="w-12 h-12 sm:w-13 sm:h-13"
            />
          </span>
        </button>
      </div>

      {/* 4. Loki — Illusion Trick */}
      <div
        ref={lokiPosRef}
        className="absolute bottom-0 left-0 will-change-transform"
      >
        {/* Illusion duplicate */}
        <div
          ref={lokiCloneRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 opacity-0"
        >
          <PixelSprite
            hero="loki"
            state="special"
            frame={1}
            className="w-12 h-12 sm:w-13 sm:h-13"
          />
        </div>

        {/* Green magic particles */}
        <div
          ref={lokiSparksRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0"
        >
          {MAGIC_SPARKS.map((spark) => (
            <span
              key={spark.id}
              style={{
                left: "50%",
                top: "50%",
                transform: `translate(${spark.x}px, ${spark.y}px)`,
              }}
              className={`absolute size-1.5 rounded-xs ${spark.color}`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={triggerLoki}
          onMouseEnter={() => {
            simRef.current.lokiHovered = true;
          }}
          onMouseLeave={() => {
            simRef.current.lokiHovered = false;
          }}
          aria-label={t.sectionHeroes.lokiAria}
          className="group relative inline-flex w-14 h-14 items-end justify-center rounded-sm cursor-pointer transition-[filter] duration-150 motion-reduce:transition-none hover:drop-shadow-[0_0_6px_rgba(255,230,109,0.7)] focus-visible:drop-shadow-[0_0_6px_rgba(255,230,109,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-7 right-0 whitespace-nowrap rounded-xs border px-2 py-0.5 font-label text-[10px] font-semibold rpg-shadow transition-opacity duration-150 ${
              lokiBubble
                ? "opacity-100 border-meadow-green bg-midnight-navy text-meadow-green"
                : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 border-lavender bg-midnight-navy text-warm-cream"
            }`}
          >
            {lokiBubble ?? t.sectionHeroes.lokiHover}
          </span>

          <span ref={lokiFlipRef} className="inline-flex items-center justify-center">
            <PixelSprite
              hero="loki"
              state={lokiPose.state}
              frame={lokiPose.frame}
              className="w-12 h-12 sm:w-13 sm:h-13"
            />
          </span>
        </button>
      </div>
    </div>
  );
}
