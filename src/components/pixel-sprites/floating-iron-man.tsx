"use client";

import { useEffect, useRef, useState } from "react";
import { PixelSprite } from "@/components/pixel-sprites/pixel-sprite";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { gsap } from "@/lib/motion/gsap";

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
  dot.style.left = `${leftPx}px`;
  dot.style.bottom = `${bottomPx}px`;

  if (typeof dot.animate === "function") {
    dot.animate(
      [
        { opacity: 1, transform: "translate3d(0px, 0px, 0) scale(1)" },
        {
          opacity: 0,
          transform: `translate3d(${dx.toFixed(0)}px, ${dy.toFixed(0)}px, 0) scale(0.35)`,
        },
      ],
      { duration: durationMs, easing: "ease-out", fill: "forwards" },
    );
  }
}

/**
 * Floating Iron Man viewport companion anchored to the right side of the
 * screen. Hovers smoothly along with scroll (zero React re-renders per frame)
 * and rockets upward with blue repulsor ignition on a single click.
 */
export function FloatingIronMan() {
  const motionPaused = useGlobalMotionPaused();
  const { t } = useTranslations();
  const btnRef = useRef<HTMLButtonElement>(null);
  const flyRef = useRef<HTMLSpanElement>(null);
  const idlePoolRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const burstPoolRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const idlePoolCursorRef = useRef(0);
  const phaseRef = useRef<FlightPhase>("idle");
  const motionPausedRef = useRef(motionPaused);
  const prefersReducedRef = useRef(false);
  const tweenRef = useRef<gsap.core.Timeline | null>(null);
  const pollRafRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<FlightPhase>("idle");
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const flyEl = flyRef.current;
    if (!flyEl) return;

    motionPausedRef.current = motionPaused;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedRef.current = mq.matches;

    let rafId = 0;
    let lastSparkTime = 0;

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const resetIdleTransform = () => {
      if (phaseRef.current === "idle") {
        flyEl.style.transform = "translate3d(0px, 0px, 0px) rotate(0deg)";
      }
    };

    const shouldRun = () =>
      !motionPausedRef.current &&
      !prefersReducedRef.current &&
      !document.hidden;

    const tick = (now: number) => {
      rafId = 0;
      if (!shouldRun()) {
        resetIdleTransform();
        return;
      }

      if (phaseRef.current === "idle") {
        const t = now / 1000;
        const swayX = Math.sin(t * 0.95) * 6;
        const hoverY = Math.sin(t * 2.3) * 5;
        const tilt = Math.cos(t * 0.95) * 3.5;

        flyEl.style.transform = `translate3d(${swayX.toFixed(1)}px, ${hoverY.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;

        if (now - lastSparkTime >= 180) {
          lastSparkTime = now;
          const legOffsets = [18, 36];
          const colors = getJetParticleColors();
          for (let i = 0; i < legOffsets.length; i += 1) {
            const slotIdx = idlePoolCursorRef.current % IDLE_PARTICLE_SLOTS.length;
            idlePoolCursorRef.current += 1;
            const dot = idlePoolRefs.current[slotIdx] ?? null;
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
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== 0 || !shouldRun()) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLifecycle = () => {
      if (shouldRun()) {
        startLoop();
      } else {
        stopLoop();
        resetIdleTransform();
      }
    };

    const onMqChange = (event: MediaQueryListEvent) => {
      prefersReducedRef.current = event.matches;
      syncLifecycle();
    };

    const onVisibilityChange = () => {
      syncLifecycle();
    };

    mq.addEventListener("change", onMqChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    syncLifecycle();

    return () => {
      stopLoop();
      mq.removeEventListener("change", onMqChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [motionPaused]);

  useEffect(() => {
    return () => {
      if (pollRafRef.current !== null) {
        window.cancelAnimationFrame(pollRafRef.current);
      }
      if (safetyTimerRef.current !== null) {
        window.clearTimeout(safetyTimerRef.current);
      }
      tweenRef.current?.kill();
    };
  }, []);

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
    if (flyRef.current) {
      gsap.set(flyRef.current, { clearProps: "transform,opacity,scale" });
    }
    phaseRef.current = "idle";
    setPhase("idle");
  }

  function landBackToHover() {
    if (phaseRef.current === "landing") return;
    clearAsyncTrackers();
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
    phaseRef.current = "launching";
    setPhase("launching");
    spawnJetParticles();

    if (!alreadyAtTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    const flyEl = flyRef.current;
    if (!flyEl) {
      finishLanding();
      return;
    }

    tweenRef.current?.kill();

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
        })
        .to(flyEl, {
          y: 0,
          scale: 1,
          duration: 0.32,
          ease: "power2.inOut",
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
      })
      .to(flyEl, {
        y: travelY,
        scale: 1.06,
        duration: 0.54,
        ease: "power3.in",
      });

    clearAsyncTrackers();
    safetyTimerRef.current = window.setTimeout(() => {
      if (phaseRef.current === "launching") {
        landBackToHover();
      }
    }, 2000);
  }

  const isLaunching = phase === "launching";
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
        className={`pointer-events-none absolute bottom-full right-0 mb-2 w-max whitespace-nowrap rounded-xs border-2 border-pixel-yellow bg-midnight-navy px-2.5 py-1 font-label text-label-sm text-pixel-yellow rpg-shadow transition-[opacity,transform] duration-150 ${
          hovered && phase === "idle"
            ? "opacity-100 translate-y-0"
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
          className="pointer-events-none absolute w-2 h-2 rounded-xs opacity-0"
        />
      ))}

      <span
        ref={flyRef}
        className={`relative inline-flex flex-col items-center transition-[filter] duration-150 ${
          isLaunching ? "ironman-aura-launch" : "ironman-aura-idle"
        }`}
      >
        {/* Reusable idle jet particle pool */}
        {IDLE_PARTICLE_SLOTS.map((slot) => (
          <span
            key={`idle-${slot}`}
            ref={(el) => {
              idlePoolRefs.current[slot] = el;
            }}
            aria-hidden="true"
            className="pointer-events-none absolute w-1.5 h-1.5 rounded-xs opacity-0"
          />
        ))}
        <PixelSprite
          hero="ironman"
          state={spriteState}
          frame={0}
          className="w-14 h-14 sm:w-16 sm:h-16 drop-shadow-[0_3px_0_var(--rpg-shadow-color)]"
        />

        {/* Repulsor Jet Ignition & Vertical Rocket Trail */}
        {!motionPaused && (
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
    </button>
  );
}
