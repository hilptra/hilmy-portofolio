"use client";

import { useEffect, useRef, useState } from "react";
import type { HeroSpriteState } from "@/components/pixel-sprites/hero-sprites";
import { PixelSprite } from "@/components/pixel-sprites/pixel-sprite";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useDocumentVisible } from "@/lib/motion/global-motion";
import { gsap } from "@/lib/motion/gsap";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

const QUANTUM_SPARKS = [
  { id: "qs1", x: -18, y: -12, color: "bg-turquoise" },
  { id: "qs2", x: 18, y: -14, color: "bg-coral-red" },
  { id: "qs3", x: -14, y: 10, color: "bg-pixel-yellow" },
  { id: "qs4", x: 20, y: 8, color: "bg-turquoise" },
] as const;

/**
 * Interactive Marvel pixel-art duo for the Activity section:
 * - Ant-Man: idle pacing + helmet pulse; click to shrink, dash across stage with quantum particles, and restore.
 * - Wasp: idle hover flight with active wing flap; click to take off, fly curved trajectory, fire Wing Blast, and return.
 */
export function ActivityHeroesStage() {
  const { t } = useTranslations();
  const stageRef = useRef<HTMLDivElement>(null);

  // Ant-Man refs
  const antPosRef = useRef<HTMLDivElement>(null);
  const antScaleRef = useRef<HTMLSpanElement>(null);
  const antFlipRef = useRef<HTMLSpanElement>(null);
  const antHelmetRef = useRef<HTMLSpanElement>(null);
  const antSparksRef = useRef<HTMLDivElement>(null);

  // Wasp refs
  const waspPosRef = useRef<HTMLDivElement>(null);
  const waspFlipRef = useRef<HTMLSpanElement>(null);
  const waspWingRef = useRef<HTMLSpanElement>(null);
  const waspBlastRef = useRef<HTMLDivElement>(null);

  // Lifecycle & simulation refs
  const antBusyRef = useRef(false);
  const waspBusyRef = useRef(false);
  const antTlRef = useRef<gsap.core.Timeline | null>(null);
  const waspTlRef = useRef<gsap.core.Timeline | null>(null);
  const antBubbleTimerRef = useRef<number | null>(null);
  const waspBubbleTimerRef = useRef<number | null>(null);
  const reducedTimersRef = useRef<number[]>([]);

  const simRef = useRef({
    initialized: false,
    antX: 20,
    antDir: 1 as 1 | -1,
    antPhase: 0,
    antPauseUntil: 0,
    antHovered: false,
    waspX: 220,
    waspY: -1,
    waspDir: -1 as 1 | -1,
    waspPhase: 0,
    waspHovered: false,
  });

  const motionDisabled = useRpgMotionDisabled();
  const docVisible = useDocumentVisible();
  const [inView, setInView] = useState(false);

  const [antPose, setAntPose] = useState<{
    state: HeroSpriteState;
    frame: number;
  }>({ state: "walk", frame: 0 });
  const [waspPose, setWaspPose] = useState<{
    state: HeroSpriteState;
    frame: number;
  }>({ state: "idle", frame: 0 });

  const [antBubble, setAntBubble] = useState<string | null>(null);
  const [waspBubble, setWaspBubble] = useState<string | null>(null);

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

  useEffect(() => {
    const timers = reducedTimersRef.current;
    return () => {
      antTlRef.current?.kill();
      waspTlRef.current?.kill();
      if (antBubbleTimerRef.current !== null) {
        window.clearTimeout(antBubbleTimerRef.current);
      }
      if (waspBubbleTimerRef.current !== null) {
        window.clearTimeout(waspBubbleTimerRef.current);
      }
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  // Initial placement + IntersectionObserver-gated rAF loop
  useEffect(() => {
    const stage = stageRef.current;
    const antPos = antPosRef.current;
    const waspPos = waspPosRef.current;
    if (!stage || !antPos || !waspPos) return;

    const sim = simRef.current;
    const heroW = 56;
    const pad = 12;
    const bounds = {
      curMaxX: pad,
      antMinX: pad,
      antMaxX: pad + 44,
      waspMinX: pad + 24,
      waspMaxX: pad + 44,
    };

    const measureBounds = () => {
      const curMaxX = Math.max(pad, stage.clientWidth - heroW - pad);
      const midX = curMaxX * 0.5;
      const antMinX = pad;
      const antMaxX = Math.max(antMinX + 44, midX - 24);
      const waspMinX = Math.min(curMaxX - 44, midX + 24);
      const waspMaxX = curMaxX;
      bounds.curMaxX = curMaxX;
      bounds.antMinX = antMinX;
      bounds.antMaxX = antMaxX;
      bounds.waspMinX = waspMinX;
      bounds.waspMaxX = waspMaxX;
    };

    const stageWidth = stage.clientWidth;
    measureBounds();

    if (!sim.initialized) {
      sim.antX = Math.max(pad, Math.min(24, stageWidth * 0.08));
      sim.waspX = Math.max(sim.antX + 96, stageWidth - heroW - pad);
      sim.initialized = true;
    }

    const applyStaticTransforms = () => {
      const maxX = bounds.curMaxX;
      sim.antX = Math.max(pad, Math.min(sim.antX, maxX));
      sim.waspX = Math.max(pad, Math.min(sim.waspX, maxX));
      antPos.style.transform = `translate3d(${sim.antX}px, 0px, 0)`;
      waspPos.style.transform = `translate3d(${sim.waspX}px, ${motionDisabled ? 0 : sim.waspY}px, 0)`;
      if (antFlipRef.current) {
        antFlipRef.current.style.transform = `scaleX(${sim.antDir})`;
      }
      if (waspFlipRef.current) {
        waspFlipRef.current.style.transform = `scaleX(${sim.waspDir})`;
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
    let antStep = 0;
    let antStepTimer = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const { antMinX, antMaxX, waspMinX, waspMaxX } = bounds;

      // Ant-Man idle pacing + breathing + helmet light pulse
      if (!antBusyRef.current) {
        sim.antPhase += dt * 3.2;
        const paused = sim.antHovered || now < sim.antPauseUntil;
        if (!paused) {
          sim.antX += sim.antDir * 28 * dt;
          if (sim.antX >= antMaxX) {
            sim.antX = antMaxX;
            sim.antDir = -1;
            sim.antPauseUntil = now + 850;
          } else if (sim.antX <= antMinX) {
            sim.antX = antMinX;
            sim.antDir = 1;
            sim.antPauseUntil = now + 850;
          }
        }

        const breathY = paused ? Math.sin(sim.antPhase) * 1.5 : 0;
        antPos.style.transform = `translate3d(${sim.antX.toFixed(2)}px, ${breathY.toFixed(2)}px, 0)`;

        if (!paused) {
          antStepTimer += dt * 1000;
          if (antStepTimer >= 280) {
            antStepTimer = 0;
            antStep = (antStep + 1) % 2;
          }
        } else {
          antStep = 0;
          antStepTimer = 0;
        }
        const antBobY = paused ? 0 : antStep === 0 ? -1 : 0.7;
        if (antFlipRef.current) {
          antFlipRef.current.style.transform = `scaleX(${sim.antDir}) translateY(${antBobY}px)`;
        }
        if (antHelmetRef.current) {
          const pulse = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(sim.antPhase * 1.5));
          antHelmetRef.current.style.opacity = pulse.toFixed(2);
        }

        const nextState: HeroSpriteState = paused ? "idle" : "walk";
        setAntPose((prev) =>
          prev.state === nextState ? prev : { state: nextState, frame: 0 },
        );
      }

      // Wasp idle low hover/walk right above the card border + active wing flap
      if (!waspBusyRef.current) {
        sim.waspPhase += dt * 4.2;
        if (!sim.waspHovered) {
          sim.waspX += sim.waspDir * 26 * dt;
          if (sim.waspX >= waspMaxX) {
            sim.waspX = waspMaxX;
            sim.waspDir = -1;
          } else if (sim.waspX <= waspMinX) {
            sim.waspX = waspMinX;
            sim.waspDir = 1;
          }
        }
        sim.waspY = -1 + Math.sin(sim.waspPhase) * 1.5;
        waspPos.style.transform = `translate3d(${sim.waspX.toFixed(2)}px, ${sim.waspY.toFixed(2)}px, 0)`;
        if (waspFlipRef.current) {
          waspFlipRef.current.style.transform = `scaleX(${sim.waspDir})`;
        }
        if (waspWingRef.current) {
          const wingScale = 0.88 + 0.34 * (0.5 + 0.5 * Math.sin(sim.waspPhase * 4));
          waspWingRef.current.style.transform = `scaleX(${wingScale.toFixed(2)})`;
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

  function showAntCue(text: string, ms = 1400) {
    setAntBubble(text);
    if (antBubbleTimerRef.current !== null) {
      window.clearTimeout(antBubbleTimerRef.current);
    }
    antBubbleTimerRef.current = window.setTimeout(() => {
      setAntBubble(null);
      antBubbleTimerRef.current = null;
    }, ms);
  }

  function showWaspCue(text: string, ms = 1400) {
    setWaspBubble(text);
    if (waspBubbleTimerRef.current !== null) {
      window.clearTimeout(waspBubbleTimerRef.current);
    }
    waspBubbleTimerRef.current = window.setTimeout(() => {
      setWaspBubble(null);
      waspBubbleTimerRef.current = null;
    }, ms);
  }

  function triggerAntMan() {
    if (antBusyRef.current) return;

    const stage = stageRef.current;
    const antPos = antPosRef.current;
    const scaleEl = antScaleRef.current;
    const sparks = antSparksRef.current;
    if (!stage || !antPos || !scaleEl) return;

    showAntCue(t.sectionHeroes.antmanSpecial, 1500);

    if (motionDisabled) {
      antBusyRef.current = true;
      setAntPose({ state: "special", frame: 1 });
      const tid = window.setTimeout(() => {
        setAntPose({ state: "walk", frame: 0 });
        antBusyRef.current = false;
      }, 900);
      reducedTimersRef.current.push(tid);
      return;
    }

    antBusyRef.current = true;
    const sim = simRef.current;
    const startX = sim.antX;
    const dashX = Math.min(stage.clientWidth - 72, startX + 140);

    setAntPose({ state: "special", frame: 1 });
    if (antFlipRef.current) {
      antFlipRef.current.style.transform = "scaleX(1)";
    }

    antTlRef.current?.kill();
    const tl = gsap.timeline({
      onComplete: () => {
        sim.antX = startX;
        gsap.set(antPos, { x: startX, y: 0 });
        gsap.set(scaleEl, { scale: 1 });
        if (sparks) gsap.set(sparks, { opacity: 0 });
        setAntPose({ state: "walk", frame: 0 });
        antBusyRef.current = false;
      },
    });
    antTlRef.current = tl;

    // 1. Preparation pose + shrink
    tl.to(scaleEl, { scale: 0.9, duration: 0.14, ease: "power2.out" })
      .to(scaleEl, { scale: 0.36, duration: 0.2, ease: "power3.in" });

    if (sparks) {
      tl.fromTo(
        sparks,
        { opacity: 0, scale: 0.6 },
        { opacity: 1, scale: 1.25, duration: 0.16, ease: "power2.out" },
        "<",
      );
    }

    // 2. Rapid quantum dash across stage
    tl.to(antPos, {
      x: dashX,
      y: -12,
      duration: 0.28,
      ease: "power2.inOut",
    })
      .call(() => {
        if (antFlipRef.current) {
          antFlipRef.current.style.transform = "scaleX(-1)";
        }
      })
      .to(antPos, {
        x: startX,
        y: 0,
        duration: 0.3,
        ease: "power2.inOut",
      });

    if (sparks) {
      tl.to(sparks, { opacity: 0, duration: 0.2 }, "-=0.15");
    }

    // 3. Grow back to normal size with victory hop
    tl.call(() => {
      if (antFlipRef.current) {
        antFlipRef.current.style.transform = `scaleX(${sim.antDir})`;
      }
    })
      .to(scaleEl, { scale: 1.08, duration: 0.16, ease: "back.out(2)" })
      .to(scaleEl, { scale: 1, duration: 0.14, ease: "power2.out" });
  }

  function triggerWasp() {
    if (waspBusyRef.current) return;

    const stage = stageRef.current;
    const waspPos = waspPosRef.current;
    const blast = waspBlastRef.current;
    if (!stage || !waspPos) return;

    showWaspCue(t.sectionHeroes.waspSpecial, 1500);

    if (motionDisabled) {
      waspBusyRef.current = true;
      setWaspPose({ state: "special", frame: 1 });
      const tid = window.setTimeout(() => {
        setWaspPose({ state: "idle", frame: 0 });
        waspBusyRef.current = false;
      }, 900);
      reducedTimersRef.current.push(tid);
      return;
    }

    waspBusyRef.current = true;
    const sim = simRef.current;
    const startX = sim.waspX;
    const startY = sim.waspY;
    const arcX = Math.max(stage.clientWidth * 0.45, startX - 110);

    setWaspPose({ state: "special", frame: 1 });
    if (waspFlipRef.current) {
      waspFlipRef.current.style.transform = "scaleX(-1)";
    }

    waspTlRef.current?.kill();
    const tl = gsap.timeline({
      onComplete: () => {
        sim.waspX = startX;
        sim.waspY = startY;
        setWaspPose({ state: "idle", frame: 0 });
        if (waspWingRef.current) {
          gsap.set(waspWingRef.current, { scaleX: 1 });
        }
        if (blast) gsap.set(blast, { opacity: 0, x: 0 });
        waspBusyRef.current = false;
      },
    });
    waspTlRef.current = tl;

    // 1. Wings open & take-off
    if (waspWingRef.current) {
      tl.to(waspWingRef.current, { scaleX: 1.4, duration: 0.16, ease: "power2.out" });
    }
    tl.to(waspPos, { y: -28, duration: 0.2, ease: "power2.out" }, "<");

    // 2. Curved aerial trajectory
    tl.to(waspPos, {
      x: (startX + arcX) * 0.5,
      y: -36,
      duration: 0.24,
      ease: "sine.out",
    }).to(waspPos, {
      x: arcX,
      y: -18,
      duration: 0.24,
      ease: "sine.in",
    });

    // 3. Brief hover pause + Wing Blast
    if (blast) {
      tl.fromTo(
        blast,
        { opacity: 0, x: 0 },
        { opacity: 1, x: -72, duration: 0.26, ease: "power3.out" },
      ).to(blast, { opacity: 0, duration: 0.14 });
    }

    // 4. Return flight to initial position
    tl.call(() => {
      if (waspFlipRef.current) {
        waspFlipRef.current.style.transform = "scaleX(1)";
      }
    }).to(waspPos, {
      x: startX,
      y: startY,
      duration: 0.36,
      ease: "sine.inOut",
    });
  }

  return (
    <div
      ref={stageRef}
      className="relative h-20 sm:h-24 w-full -mb-1.5 select-none"
      aria-label="Activity Guardians"
    >
      {/* 1. Ant-Man — Quantum Shift */}
      <div
        ref={antPosRef}
        className="absolute bottom-0 left-0 will-change-transform"
      >
        <div
          ref={antSparksRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0"
        >
          {QUANTUM_SPARKS.map((spark) => (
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
          onClick={triggerAntMan}
          onMouseEnter={() => {
            simRef.current.antHovered = true;
          }}
          onMouseLeave={() => {
            simRef.current.antHovered = false;
          }}
          aria-label={t.sectionHeroes.antmanAria}
          className="group relative inline-flex w-14 h-14 items-end justify-center rounded-sm cursor-pointer transition-[filter] duration-150 motion-reduce:transition-none hover:drop-shadow-[0_0_6px_rgba(255,230,109,0.7)] focus-visible:drop-shadow-[0_0_6px_rgba(255,230,109,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-7 left-0 whitespace-nowrap rounded-xs border px-2 py-0.5 font-label text-[10px] font-semibold rpg-shadow transition-opacity duration-150 ${
              antBubble
                ? "opacity-100 border-turquoise bg-midnight-navy text-turquoise"
                : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 border-coral-red bg-midnight-navy text-warm-cream"
            }`}
          >
            {antBubble ?? t.sectionHeroes.antmanHover}
          </span>

          <span
            ref={antHelmetRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 size-2 rounded-full bg-turquoise opacity-50"
          />

          <span ref={antScaleRef} className="inline-flex items-center justify-center">
            <span ref={antFlipRef} className="inline-flex items-center justify-center">
              <PixelSprite
                hero="antman"
                state={antPose.state}
                frame={antPose.frame}
                className="w-12 h-12 sm:w-13 sm:h-13"
              />
            </span>
          </span>
        </button>
      </div>

      {/* 2. Wasp — Wing Blast */}
      <div
        ref={waspPosRef}
        className="absolute bottom-0 left-0 will-change-transform"
      >
        <button
          type="button"
          onClick={triggerWasp}
          onMouseEnter={() => {
            simRef.current.waspHovered = true;
          }}
          onMouseLeave={() => {
            simRef.current.waspHovered = false;
          }}
          aria-label={t.sectionHeroes.waspAria}
          className="group relative inline-flex w-14 h-14 items-end justify-center rounded-sm cursor-pointer transition-[filter] duration-150 motion-reduce:transition-none hover:drop-shadow-[0_0_6px_rgba(255,230,109,0.7)] focus-visible:drop-shadow-[0_0_6px_rgba(255,230,109,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-7 right-0 whitespace-nowrap rounded-xs border px-2 py-0.5 font-label text-[10px] font-semibold rpg-shadow transition-opacity duration-150 ${
              waspBubble
                ? "opacity-100 border-pixel-yellow bg-midnight-navy text-pixel-yellow"
                : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 border-sky-blue bg-midnight-navy text-warm-cream"
            }`}
          >
            {waspBubble ?? t.sectionHeroes.waspHover}
          </span>

          {/* Wing shimmer */}
          <span
            ref={waspWingRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-4 inset-x-1 h-3 rounded-xs bg-sky-blue/25"
          />

          {/* Wing Blast projectile */}
          <div
            ref={waspBlastRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-1 flex items-center gap-1 opacity-0"
          >
            <span className="size-1.5 bg-sky-blue" />
            <span className="h-1.5 w-8 rounded-xs bg-pixel-yellow shadow-[0_0_8px_rgba(255,230,109,0.9)]" />
            <span className="size-2 rounded-xs bg-turquoise" />
          </div>

          <span ref={waspFlipRef} className="inline-flex items-center justify-center">
            <PixelSprite
              hero="wasp"
              state={waspPose.state}
              frame={waspPose.frame}
              className="w-12 h-12 sm:w-13 sm:h-13"
            />
          </span>
        </button>
      </div>
    </div>
  );
}
