"use client";

import { useEffect, useRef, useState } from "react";
import { PixelSprite } from "@/components/pixel-sprites/pixel-sprite";
import { useRpgExplorationActions } from "@/components/rpg/rpg-exploration-provider";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { gsap } from "@/lib/motion/gsap";
import { useRpgReducedMotion } from "@/lib/rpg/reduced-motion";

type FlightPhase = "idle" | "launching" | "landing";

const DARK_JET_PARTICLE_COLORS = [
  "#FFF4DC",
  "#38D9C5",
  "#74C0FC",
  "#FFE66D",
] as const;

const PINK_JET_PARTICLE_COLORS = [
  "#FFF9F0",
  "#EC70AE",
  "#F48FBD",
  "#FFD6E8",
] as const;

function getJetParticleColors(): readonly string[] {
  if (
    typeof document !== "undefined" &&
    document.documentElement.dataset.theme === "pink"
  ) {
    return PINK_JET_PARTICLE_COLORS;
  }
  return DARK_JET_PARTICLE_COLORS;
}

const IDLE_PARTICLE_SLOTS = [0, 1, 2, 3, 4, 5] as const;
const BURST_PARTICLE_SLOTS = [0, 1, 2, 3, 4, 5, 6, 7] as const;
const IDLE_SPARK_INTERVAL_MS = 180;

// Sampled 36-stop linear WAAPI keyframes matching Math.sin/cos(t * 0.95) and Math.sin(t * 2.3)
const HOVER_SAMPLE_STEPS = 36;
const HOVER_X_FREQ = 0.95;
const HOVER_Y_FREQ = 2.3;
const SWAY_X_AMPLITUDE = 6;
const HOVER_Y_AMPLITUDE = 5;
const TILT_AMPLITUDE = 3.5;
const HOVER_X_PERIOD_MS = (Math.PI * 2 * 1000) / HOVER_X_FREQ;
const HOVER_Y_PERIOD_MS = (Math.PI * 2 * 1000) / HOVER_Y_FREQ;

const HOVER_X_KEYFRAMES: Keyframe[] = Array.from(
  { length: HOVER_SAMPLE_STEPS + 1 },
  (_, index) => {
    const theta = (Math.PI * 2 * index) / HOVER_SAMPLE_STEPS;
    const x = Math.sin(theta) * SWAY_X_AMPLITUDE;
    const tilt = Math.cos(theta) * TILT_AMPLITUDE;
    return {
      transform: `translate3d(${x.toFixed(2)}px, 0px, 0) rotate(${tilt.toFixed(2)}deg)`,
    };
  },
);

const HOVER_Y_KEYFRAMES: Keyframe[] = Array.from(
  { length: HOVER_SAMPLE_STEPS + 1 },
  (_, index) => {
    const theta = (Math.PI * 2 * index) / HOVER_SAMPLE_STEPS;
    const y = Math.sin(theta) * HOVER_Y_AMPLITUDE;
    return {
      transform: `translate3d(0px, ${y.toFixed(2)}px, 0)`,
    };
  },
);

interface HoverPose {
  x: number;
  y: number;
  rotation: number;
}

function captureHoverPose(
  hoverXEl: HTMLSpanElement | null,
  hoverYEl: HTMLSpanElement | null,
  hasActiveWaapi: boolean,
  elapsedMs: number,
): HoverPose {
  if (!hasActiveWaapi || !hoverXEl || !hoverYEl) {
    return { x: 0, y: 0, rotation: 0 };
  }

  if (typeof window !== "undefined" && typeof window.DOMMatrix === "function") {
    try {
      const rawX = window.getComputedStyle(hoverXEl).transform;
      const rawY = window.getComputedStyle(hoverYEl).transform;
      let x = 0;
      let rotation = 0;
      let y = 0;

      if (rawX && rawX !== "none") {
        const matrixX = new window.DOMMatrix(rawX);
        x = Number.isFinite(matrixX.m41) ? matrixX.m41 : 0;
        rotation =
          Number.isFinite(matrixX.b) && Number.isFinite(matrixX.a)
            ? Math.atan2(matrixX.b, matrixX.a) * (180 / Math.PI)
            : 0;
      }

      if (rawY && rawY !== "none") {
        const matrixY = new window.DOMMatrix(rawY);
        y = Number.isFinite(matrixY.m42) ? matrixY.m42 : 0;
      }

      return { x, y, rotation };
    } catch {
      // Fall back to analytical phase below if DOMMatrix parsing throws
    }
  }

  const t = elapsedMs / 1000;
  return {
    x: Math.sin(t * HOVER_X_FREQ) * SWAY_X_AMPLITUDE,
    y: Math.sin(t * HOVER_Y_FREQ) * HOVER_Y_AMPLITUDE,
    rotation: Math.cos(t * HOVER_X_FREQ) * TILT_AMPLITUDE,
  };
}

function triggerPooledParticle(
  dot: HTMLSpanElement | null,
  color: string,
  leftPx: number,
  bottomPx: number,
  dx: number,
  dy: number,
  durationMs: number,
) {
  if (!dot) return;
  dot.style.backgroundColor = color;

  if (typeof dot.animate === "function") {
    // Pool elements stay CSS-anchored at left-0 bottom-0 so offset + travel use compositor transforms only
    const startX = leftPx;
    const startY = -bottomPx;
    dot.animate(
      [
        {
          opacity: 1,
          transform: `translate3d(${startX.toFixed(1)}px, ${startY.toFixed(1)}px, 0) scale(1)`,
        },
        {
          opacity: 0,
          transform: `translate3d(${(startX + dx).toFixed(1)}px, ${(startY + dy).toFixed(1)}px, 0) scale(0.35)`,
        },
      ],
      // Base slot class already has opacity-0; omitting fill: "forwards" avoids retaining finished WAAPI effects
      { duration: durationMs, easing: "ease-out" },
    );
  }
}

function clearPoolAnimations(pool: Array<HTMLSpanElement | null>) {
  for (let i = 0; i < pool.length; i += 1) {
    const dot = pool[i];
    if (dot && typeof dot.getAnimations === "function") {
      const animations = dot.getAnimations();
      for (let j = 0; j < animations.length; j += 1) {
        animations[j]?.cancel();
      }
    }
  }
}

/**
 * Floating Iron Man viewport companion anchored to the right side of the
 * screen. Hovers smoothly along with scroll (zero React re-renders per frame)
 * and rockets upward with blue repulsor ignition on a single click.
 */
export function FloatingIronMan() {
  const motionPaused = useGlobalMotionPaused();
  const prefersReduced = useRpgReducedMotion();
  const { t } = useTranslations();
  const { lockRealm } = useRpgExplorationActions();
  const btnRef = useRef<HTMLButtonElement>(null);
  const flyRef = useRef<HTMLSpanElement>(null);
  const hoverYRef = useRef<HTMLSpanElement>(null);
  const hoverXRef = useRef<HTMLSpanElement>(null);
  const idlePoolRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const burstPoolRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const idlePoolCursorRef = useRef(0);
  const phaseRef = useRef<FlightPhase>("idle");
  const motionPausedRef = useRef(motionPaused);
  const prefersReducedRef = useRef(false);
  const tweenRef = useRef<gsap.core.Timeline | null>(null);
  const pollRafRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const hoverOriginMsRef = useRef<number | null>(null);
  const syncIdleLoopRef = useRef<() => void>(() => {});
  const stopIdleLoopRef = useRef<() => void>(() => {});
  const captureIdlePoseRef = useRef<() => HoverPose>(() => ({
    x: 0,
    y: 0,
    rotation: 0,
  }));

  const [phase, setPhase] = useState<FlightPhase>("idle");
  const [hovered, setHovered] = useState(false);

  const motionDisabled = motionPaused || prefersReduced;

  function clearAsyncTrackers() {
    if (pollRafRef.current !== null) {
      window.cancelAnimationFrame(pollRafRef.current);
      pollRafRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }

  useEffect(() => {
    const flyEl = flyRef.current;
    const hoverYEl = hoverYRef.current;
    const hoverXEl = hoverXRef.current;
    if (!flyEl || !hoverYEl || !hoverXEl) return;

    motionPausedRef.current = motionPaused;
    prefersReducedRef.current = prefersReduced;

    let hoverXAnim: Animation | null = null;
    let hoverYAnim: Animation | null = null;
    let sparkTimerId = 0;
    let lastSparkTime = 0;
    let disposed = false;
    const idlePool = idlePoolRefs.current;
    const burstPool = burstPoolRefs.current;

    const stopHoverAnimations = () => {
      hoverXAnim?.cancel();
      hoverXAnim = null;
      hoverYAnim?.cancel();
      hoverYAnim = null;
    };

    const stopSparkTimer = () => {
      if (sparkTimerId !== 0) {
        window.clearTimeout(sparkTimerId);
        sparkTimerId = 0;
      }
    };

    const stopLoop = () => {
      stopHoverAnimations();
      stopSparkTimer();
    };

    const shouldRun = () =>
      !disposed &&
      phaseRef.current === "idle" &&
      !motionPausedRef.current &&
      !prefersReducedRef.current &&
      !document.hidden;

    const emitIdleSparks = () => {
      const legOffsets = [18, 36];
      const colors = getJetParticleColors();
      for (let i = 0; i < legOffsets.length; i += 1) {
        const slotIdx = idlePoolCursorRef.current % IDLE_PARTICLE_SLOTS.length;
        idlePoolCursorRef.current += 1;
        const dot = idlePool[slotIdx] ?? null;
        triggerPooledParticle(
          dot,
          colors[Math.floor(Math.random() * colors.length)],
          (legOffsets[i] ?? 26) + (Math.random() - 0.5) * 6,
          0,
          (Math.random() - 0.5) * 14,
          16 + Math.random() * 14,
          520,
        );
      }
    };

    const runSparkTick = () => {
      sparkTimerId = 0;
      if (!shouldRun()) return;
      lastSparkTime = performance.now();
      emitIdleSparks();
      if (shouldRun()) {
        sparkTimerId = window.setTimeout(runSparkTick, IDLE_SPARK_INTERVAL_MS);
      }
    };

    const startSparkTimer = () => {
      if (sparkTimerId !== 0 || !shouldRun()) return;
      const now = performance.now();
      const elapsed =
        lastSparkTime === 0 ? IDLE_SPARK_INTERVAL_MS : now - lastSparkTime;
      const delay = Math.max(0, IDLE_SPARK_INTERVAL_MS - elapsed);
      if (delay === 0) {
        runSparkTick();
      } else {
        sparkTimerId = window.setTimeout(runSparkTick, delay);
      }
    };

    const startHoverAnimations = () => {
      if (!shouldRun() || hoverXAnim || hoverYAnim) return;
      if (
        typeof hoverXEl.animate !== "function" ||
        typeof hoverYEl.animate !== "function"
      ) {
        return;
      }

      const now = performance.now();
      if (hoverOriginMsRef.current === null) {
        hoverOriginMsRef.current = now;
      }
      const elapsedMs = Math.max(0, now - hoverOriginMsRef.current);

      const nextXAnim = hoverXEl.animate(HOVER_X_KEYFRAMES, {
        duration: HOVER_X_PERIOD_MS,
        easing: "linear",
        iterations: Infinity,
      });
      const nextYAnim = hoverYEl.animate(HOVER_Y_KEYFRAMES, {
        duration: HOVER_Y_PERIOD_MS,
        easing: "linear",
        iterations: Infinity,
      });

      // Keep both sinusoidal layers locked to the same continuous phase origin
      if (elapsedMs > 0) {
        nextXAnim.currentTime = elapsedMs;
        nextYAnim.currentTime = elapsedMs;
      }

      hoverXAnim = nextXAnim;
      hoverYAnim = nextYAnim;
    };

    const startLoop = () => {
      if (!shouldRun()) return;
      startHoverAnimations();
      startSparkTimer();
    };

    const syncLifecycle = () => {
      if (shouldRun()) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    captureIdlePoseRef.current = () => {
      const hasActiveWaapi = Boolean(hoverXAnim || hoverYAnim);
      const elapsedMs =
        hoverOriginMsRef.current === null
          ? 0
          : Math.max(0, performance.now() - hoverOriginMsRef.current);
      return captureHoverPose(hoverXEl, hoverYEl, hasActiveWaapi, elapsedMs);
    };

    syncIdleLoopRef.current = syncLifecycle;
    stopIdleLoopRef.current = stopLoop;

    if (motionPaused || prefersReduced) {
      if (phaseRef.current !== "idle") {
        clearAsyncTrackers();
        tweenRef.current?.kill();
        tweenRef.current = null;
        gsap.set(flyEl, { clearProps: "transform,opacity,scale" });
        phaseRef.current = "idle";
        queueMicrotask(() => {
          setPhase("idle");
        });
      }
      hoverOriginMsRef.current = null;
      clearPoolAnimations(idlePool);
      clearPoolAnimations(burstPool);
    }

    document.addEventListener("visibilitychange", syncLifecycle);
    syncLifecycle();

    return () => {
      disposed = true;
      stopLoop();
      captureIdlePoseRef.current = () => ({ x: 0, y: 0, rotation: 0 });
      syncIdleLoopRef.current = () => {};
      stopIdleLoopRef.current = () => {};
      document.removeEventListener("visibilitychange", syncLifecycle);
    };
  }, [motionPaused, prefersReduced]);

  useEffect(() => {
    const idlePool = idlePoolRefs.current;
    const burstPool = burstPoolRefs.current;
    return () => {
      clearAsyncTrackers();
      tweenRef.current?.kill();
      tweenRef.current = null;
      clearPoolAnimations(idlePool);
      clearPoolAnimations(burstPool);
    };
  }, []);

  function spawnJetParticles() {
    const colors = getJetParticleColors();
    for (let i = 0; i < BURST_PARTICLE_SLOTS.length; i += 1) {
      const dot = burstPoolRefs.current[i] ?? null;
      triggerPooledParticle(
        dot,
        colors[i % colors.length],
        22 + (i % 2) * 18 + (Math.random() - 0.5) * 8,
        8,
        (Math.random() - 0.5) * 28,
        24 + Math.random() * 26,
        540,
      );
    }
  }

  function finishLanding() {
    clearAsyncTrackers();
    tweenRef.current?.kill();
    tweenRef.current = null;
    if (flyRef.current) {
      gsap.set(flyRef.current, { clearProps: "transform,opacity,scale" });
    }
    // Reset origin so post-landing idle resumes cleanly from x=0, y=0
    hoverOriginMsRef.current = null;
    phaseRef.current = "idle";
    setPhase("idle");
    syncIdleLoopRef.current();
  }

  function landBackToHover() {
    if (phaseRef.current === "landing") return;
    clearAsyncTrackers();
    stopIdleLoopRef.current();
    phaseRef.current = "landing";
    setPhase("landing");

    const flyEl = flyRef.current;
    if (!flyEl) {
      finishLanding();
      return;
    }

    tweenRef.current?.kill();
    tweenRef.current = gsap.timeline({ onComplete: finishLanding }).fromTo(
      flyEl,
      { y: -44, x: 0, rotation: 0, scale: 0.96, opacity: 0 },
      {
        y: 0,
        x: 0,
        rotation: 0,
        scale: 1,
        opacity: 1,
        duration: 0.34,
        ease: "power2.out",
        force3D: true,
      },
    );
  }

  function handleBackToTop() {
    if (phaseRef.current !== "idle") return;

    const reduced = motionPausedRef.current || prefersReducedRef.current;
    if (reduced) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const alreadyAtTop = window.scrollY <= 8;
    const startPose = captureIdlePoseRef.current();
    phaseRef.current = "launching";
    stopIdleLoopRef.current();
    setPhase("launching");
    spawnJetParticles();

    if (!alreadyAtTop) {
      lockRealm("home");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    const flyEl = flyRef.current;
    if (!flyEl) {
      finishLanding();
      return;
    }

    tweenRef.current?.kill();
    gsap.set(flyEl, {
      x: startPose.x,
      y: startPose.y,
      rotation: startPose.rotation,
      scale: 1,
      opacity: 1,
      force3D: true,
    });

    if (alreadyAtTop) {
      tweenRef.current = gsap
        .timeline({ onComplete: finishLanding })
        .to(flyEl, {
          y: -48,
          x: 0,
          rotation: 0,
          scale: 1.06,
          duration: 0.28,
          ease: "power2.out",
          force3D: true,
        })
        .to(flyEl, {
          y: 0,
          scale: 1,
          duration: 0.32,
          ease: "power2.inOut",
          force3D: true,
        });
      return;
    }

    let takeoffFinished = false;
    let lastScrollY = window.scrollY;
    let stagnantFrames = 0;

    const waitForTopOrSettle = () => {
      if (phaseRef.current !== "launching") return;

      const currentY = window.scrollY;
      if (currentY <= 8) {
        if (takeoffFinished) {
          landBackToHover();
          return;
        }
      } else if (takeoffFinished) {
        if (Math.abs(currentY - lastScrollY) < 0.5) {
          stagnantFrames += 1;
          // User interrupted smooth scroll or scroll settled
          if (stagnantFrames >= 10) {
            landBackToHover();
            return;
          }
        } else {
          stagnantFrames = 0;
        }
      }

      lastScrollY = currentY;
      pollRafRef.current = window.requestAnimationFrame(waitForTopOrSettle);
    };

    const travelY = -(window.innerHeight + 140);
    tweenRef.current = gsap
      .timeline({
        onComplete: () => {
          takeoffFinished = true;
          waitForTopOrSettle();
        },
      })
      .to(flyEl, {
        y: 6,
        x: 0,
        rotation: 0,
        scale: 1.04,
        duration: 0.12,
        ease: "power2.out",
        force3D: true,
      })
      .to(flyEl, {
        y: travelY,
        scale: 1.06,
        duration: 0.54,
        ease: "power3.in",
        force3D: true,
      });

    clearAsyncTrackers();
    safetyTimerRef.current = window.setTimeout(() => {
      if (phaseRef.current === "launching") {
        landBackToHover();
      }
    }, 2000);
  }

  const activePhase: FlightPhase = motionDisabled ? "idle" : phase;
  const isLaunching = activePhase === "launching";
  const spriteState = isLaunching ? "special" : "idle";

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleBackToTop}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      aria-label={t.common.backToTop}
      className="fixed right-4 bottom-5 sm:right-6 sm:bottom-7 z-50 inline-flex min-w-14 min-h-14 touch-manipulation flex-col items-center justify-center rounded-sm p-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-full right-0 mb-2 w-max whitespace-nowrap rounded-xs border-2 border-pixel-yellow bg-midnight-navy px-2.5 py-1 font-label text-label-sm text-pixel-yellow rpg-shadow ${
          motionDisabled
            ? ""
            : "transition-[opacity,transform] duration-150"
        } ${
          hovered && activePhase === "idle"
            ? "opacity-100 translate-y-0"
            : motionDisabled
              ? "opacity-0"
              : "opacity-0 translate-y-1"
        }`}
      >
        {t.common.backToTopBadge}
      </span>

      {/* Reusable launch burst particle pool */}
      {BURST_PARTICLE_SLOTS.map((slot) => (
        <span
          key={`burst-${slot}`}
          ref={(el) => {
            burstPoolRefs.current[slot] = el;
          }}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 bottom-0 w-2 h-2 rounded-xs opacity-0"
        />
      ))}

      <span
        ref={flyRef}
        className="relative inline-flex flex-col items-center"
        style={activePhase !== "idle" ? { willChange: "transform" } : undefined}
      >
        <span ref={hoverYRef} className="inline-flex flex-col items-center">
          <span
            ref={hoverXRef}
            className="relative inline-flex flex-col items-center"
          >
            {/* Reusable idle jet particle pool */}
            {IDLE_PARTICLE_SLOTS.map((slot) => (
              <span
                key={`idle-${slot}`}
                ref={(el) => {
                  idlePoolRefs.current[slot] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 bottom-0 w-1.5 h-1.5 rounded-xs opacity-0"
              />
            ))}

            {/* Aura filter separated from transform element to avoid per-frame drop-shadow re-rasterization during takeoff */}
            <span
              className={`inline-flex flex-col items-center ${
                isLaunching
                  ? "ironman-aura-launch transition-none"
                  : motionDisabled
                    ? "ironman-aura-idle transition-none"
                    : "ironman-aura-idle transition-[filter] duration-150"
              }`}
            >
              <PixelSprite
                hero="ironman"
                state={spriteState}
                frame={0}
                className="w-14 h-14 sm:w-16 sm:h-16 drop-shadow-[0_3px_0_var(--rpg-shadow-color)]"
              />

              {/* Repulsor Jet Ignition & Vertical Rocket Trail */}
              {!motionDisabled && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none flex items-start gap-2.5 -mt-0.5 animate-thruster-flicker"
                >
                  <span className="flex flex-col items-center">
                    <span
                      className={`ironman-flame-core ${
                        isLaunching ? "w-2.5 h-2" : "w-2 h-1.5"
                      }`}
                    />
                    <span
                      className={`ironman-flame-jet ${
                        isLaunching ? "w-2 h-7" : "w-1.5 h-2"
                      }`}
                    />
                    {isLaunching && (
                      <span className="ironman-flame-trail w-1 h-14" />
                    )}
                  </span>
                  <span className="flex flex-col items-center">
                    <span
                      className={`ironman-flame-core ${
                        isLaunching ? "w-2.5 h-2" : "w-2 h-1.5"
                      }`}
                    />
                    <span
                      className={`ironman-flame-jet ${
                        isLaunching ? "w-2 h-7" : "h-2 w-1.5"
                      }`}
                    />
                    {isLaunching && (
                      <span className="ironman-flame-trail w-1 h-14" />
                    )}
                  </span>
                </span>
              )}
            </span>
          </span>
        </span>
      </span>
    </button>
  );
}
