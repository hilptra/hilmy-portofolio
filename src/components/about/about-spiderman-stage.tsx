"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { HeroSpriteState } from "@/components/pixel-sprites/hero-sprites";
import { PixelSprite } from "@/components/pixel-sprites/pixel-sprite";
import {
  isGlobalMotionPaused,
  useDocumentVisible,
  useGlobalMotionPaused,
} from "@/lib/motion/global-motion";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";

/**
 * Spider-Man patrolling the top orange border of the Adventurer Biography card.
 * Clicking once shoots a web up to the `.pixel-grass-ledge` green dashed border
 * and swings Spider-Man + web together as one unified pendulum for ~3 seconds.
 */
export function AboutSpidermanStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const posRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const flipRef = useRef<HTMLSpanElement>(null);

  // Unified pendulum (web line + swinging Spider-Man share one transformOrigin: top center)
  const pendulumRef = useRef<HTMLDivElement>(null);
  const webLineRef = useRef<HTMLDivElement>(null);
  const swingHeroRef = useRef<HTMLDivElement>(null);

  const busyRef = useRef(false);
  const swingTlRef = useRef<gsap.core.Timeline | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);

  const poseTimerRef = useRef<number | null>(null);
  const patrolRef = useRef({
    initialized: false,
    x: 24,
    dir: 1 as 1 | -1,
    pauseUntil: 0,
    hovered: false,
  });

  const globalPaused = useGlobalMotionPaused();
  const docVisible = useDocumentVisible();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [inView, setInView] = useState(false);
  const [pose, setPose] = useState<{ state: HeroSpriteState; frame: number }>({
    state: "walk",
    frame: 0,
  });
  const [swingDir, setSwingDir] = useState<1 | -1>(1);
  const [bubble, setBubble] = useState<string | null>(null);
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const motionDisabled = globalPaused || reducedMotion;

  const showBubble = useCallback((text: string, durationMs = 1500) => {
    setBubble(text);
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current);
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setBubble(null);
      bubbleTimerRef.current = null;
    }, durationMs);
  }, []);

  // Listen to prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia(MOTION_ALLOWED_QUERY);
    const sync = () => setReducedMotion(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Observe whether the stage is in viewport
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
      { threshold: 0.05 },
    );

    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // ScrollTrigger "LORE TIME!" when #about enters viewport
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_ALLOWED_QUERY, () => {
        const trigger = ScrollTrigger.create({
          trigger: "#about",
          start: "top 80%",
          once: true,
          onEnter: () => {
            if (isGlobalMotionPaused() || busyRef.current) return;
            showBubble("LORE TIME!", 1300);
          },
        });
        return () => trigger.kill();
      });
    },
    { scope: stageRef },
  );

  // Pause/resume active swing timeline when stage leaves/enters viewport
  useEffect(() => {
    const tl = swingTlRef.current;
    if (!tl) return;
    if (inView && !motionDisabled) {
      tl.resume();
    } else {
      tl.pause();
    }
  }, [inView, motionDisabled]);

  // Reset swing if motion becomes disabled
  useEffect(() => {
    if (!motionDisabled) {
      if (poseTimerRef.current !== null) {
        window.clearTimeout(poseTimerRef.current);
        poseTimerRef.current = null;
      }
      return;
    }
    swingTlRef.current?.kill();
    swingTlRef.current = null;
    busyRef.current = false;
    if (btnRef.current) gsap.set(btnRef.current, { opacity: 1 });
    if (pendulumRef.current) {
      gsap.set(pendulumRef.current, { opacity: 0, rotation: 0 });
    }
    if (swingHeroRef.current) {
      gsap.set(swingHeroRef.current, { opacity: 0, y: 0 });
    }
  }, [motionDisabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      swingTlRef.current?.kill();
      if (bubbleTimerRef.current !== null) {
        window.clearTimeout(bubbleTimerRef.current);
      }
      if (poseTimerRef.current !== null) {
        window.clearTimeout(poseTimerRef.current);
      }
    };
  }, []);

  // Natural patrol along the orange border of the biography card
  useEffect(() => {
    const stage = stageRef.current;
    const pos = posRef.current;
    const btn = btnRef.current;
    const flip = flipRef.current;
    if (!stage || !pos || !btn || !flip) return;

    const bounds = { minX: 8, maxX: 280 };
    const measureBounds = () => {
      const w = stage.clientWidth || 320;
      const spriteW = btn.offsetWidth || 56;
      bounds.minX = 8;
      bounds.maxX = Math.max(bounds.minX + 20, w - spriteW - 8);
    };

    measureBounds();

    const p = patrolRef.current;
    if (!p.initialized) {
      p.x = Math.min(bounds.maxX, 24);
      p.initialized = true;
    } else {
      p.x = Math.max(bounds.minX, Math.min(bounds.maxX, p.x));
    }

    pos.style.transform = `translate3d(${p.x}px, 0px, 0)`;
    flip.style.transform = `scaleX(${p.dir})`;

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(measureBounds);
      resizeObserver.observe(stage);
    }

    if (motionDisabled || !inView || !docVisible) {
      return () => {
        resizeObserver?.disconnect();
      };
    }

    let rafId = 0;
    let lastTime = performance.now();
    let frameTimer = 0;
    let walkStep = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (!busyRef.current && !p.hovered) {
        if (now >= p.pauseUntil) {
          p.x += p.dir * 52 * dt;
          if (p.x >= bounds.maxX) {
            p.x = bounds.maxX;
            p.dir = -1;
            p.pauseUntil = now + 500;
            walkStep = 0;
            frameTimer = 0;
            setPose((prev) =>
              prev.state === "idle" ? prev : { ...prev, state: "idle" },
            );
          } else if (p.x <= bounds.minX) {
            p.x = bounds.minX;
            p.dir = 1;
            p.pauseUntil = now + 500;
            walkStep = 0;
            frameTimer = 0;
            setPose((prev) =>
              prev.state === "idle" ? prev : { ...prev, state: "idle" },
            );
          } else {
            frameTimer += dt * 1000;
            if (frameTimer >= 210) {
              frameTimer = 0;
              walkStep = (walkStep + 1) % 2;
            }
            setPose((prev) =>
              prev.state === "walk" ? prev : { state: "walk", frame: 0 },
            );
          }
          const bobY = now < p.pauseUntil ? 0 : walkStep === 0 ? -1 : 0.7;
          pos.style.transform = `translate3d(${p.x}px, 0px, 0)`;
          flip.style.transform = `scaleX(${p.dir}) translateY(${bobY}px)`;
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

  const handleMouseEnter = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const p = patrolRef.current;
      const btn = btnRef.current;
      p.hovered = true;
      if (btn && !busyRef.current) {
        const r = btn.getBoundingClientRect();
        p.dir = event.clientX < r.left + r.width / 2 ? -1 : 1;
        if (flipRef.current) {
          flipRef.current.style.transform = `scaleX(${p.dir})`;
        }
        setPose({ state: "idle", frame: 0 });
      }
      if (!busyRef.current) {
        showBubble("SPIDEY-SENSE!", 1100);
      }
    },
    [showBubble],
  );

  const handleMouseLeave = useCallback(() => {
    patrolRef.current.hovered = false;
    if (!busyRef.current && !motionDisabled) {
      setPose((prev) => ({ state: "walk", frame: prev.frame }));
    }
  }, [motionDisabled]);

  // Single-click Web-Swing up to `.pixel-grass-ledge` green dashed border for ~3s
  const handleClick = useCallback(() => {
    if (busyRef.current) return;

    showBubble("THWIP! WEB-SWING!", 3400);

    if (motionDisabled) {
      setPose({ state: "special", frame: 0 });
      if (poseTimerRef.current !== null) {
        window.clearTimeout(poseTimerRef.current);
      }
      poseTimerRef.current = window.setTimeout(() => {
        poseTimerRef.current = null;
        setPose({ state: "idle", frame: 0 });
      }, 1000);
      return;
    }

    const stage = stageRef.current;
    const btn = btnRef.current;
    const pendulum = pendulumRef.current;
    const webLine = webLineRef.current;
    const swingHero = swingHeroRef.current;
    if (!stage || !btn || !pendulum || !webLine || !swingHero) return;

    busyRef.current = true;
    swingTlRef.current?.kill();
    setSwingDir(patrolRef.current.dir);

    const stageRect = stage.getBoundingClientRect();
    const grassEl = document.querySelector(".pixel-grass-ledge");
    const aboutEl = document.getElementById("about");

    // Top anchor directly on the green dashed `.pixel-grass-ledge` border
    const anchorViewportY = grassEl
      ? grassEl.getBoundingClientRect().bottom - 4
      : aboutEl
        ? aboutEl.getBoundingClientRect().top - 38
        : stageRect.top - 120;

    // Attach web precisely to Spider-Man's upper torso/hand center (~34px above bridge bottom)
    const handViewportY = stageRect.bottom - 34;
    const fullWebLength = Math.max(80, Math.round(handViewportY - anchorViewportY));
    const liftAmount = Math.max(22, Math.min(48, Math.round(fullWebLength * 0.28)));
    const contractedLength = fullWebLength - liftAmount;

    const spideyCenterX = patrolRef.current.x + (btn.offsetWidth || 56) / 2;

    gsap.set(pendulum, {
      left: Math.round(stageRect.left + window.scrollX + spideyCenterX),
      top: Math.round(anchorViewportY + window.scrollY),
      height: fullWebLength,
      opacity: 1,
      rotation: 0,
    });
    gsap.set(webLine, {
      height: fullWebLength,
      scaleY: 0,
      transformOrigin: "bottom center",
    });
    gsap.set(swingHero, {
      opacity: 0,
      y: 0,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        swingTlRef.current = null;
        busyRef.current = false;
        patrolRef.current.pauseUntil = performance.now() + 250;
        gsap.set(btn, { opacity: 1 });
        gsap.set(pendulum, { opacity: 0, rotation: 0 });
        gsap.set(swingHero, { opacity: 0, y: 0 });
        setPose({
          state: patrolRef.current.hovered ? "idle" : "walk",
          frame: 0,
        });
      },
    });
    swingTlRef.current = tl;

    // 1. Shoot web straight up from Spider-Man's hand to the green dashed border
    tl.call(() => {
      setPose({ state: "special", frame: 0 });
    })
      .to(webLine, {
        scaleY: 1,
        duration: 0.16,
        ease: "power2.out",
      })
      // 2. Hand off sprite into the unified pendulum & pull up
      .set(btn, { opacity: 0 })
      .set(swingHero, { opacity: 1 })
      .to(
        webLine,
        {
          height: contractedLength,
          duration: 0.26,
          ease: "power2.out",
        },
        "<",
      )
      .to(
        pendulum,
        {
          height: contractedLength,
          rotation: 14,
          duration: 0.34,
          ease: "power2.out",
        },
        "<",
      )
      // 3. Swing back & forth on the attached web (~2.4s, total ~3s hanging)
      .to(pendulum, {
        rotation: -14,
        duration: 0.58,
        repeat: 3,
        yoyo: true,
        ease: "sine.inOut",
      })
      // 4. Lower back to the orange border & retract web
      .to(pendulum, {
        rotation: 0,
        height: fullWebLength,
        duration: 0.28,
        ease: "power2.inOut",
      })
      .to(
        webLine,
        {
          height: fullWebLength,
          duration: 0.28,
          ease: "power2.inOut",
        },
        "<",
      )
      .set(btn, { opacity: 1 })
      .set(swingHero, { opacity: 0 })
      .to(webLine, {
        scaleY: 0,
        transformOrigin: "top center",
        duration: 0.15,
        ease: "power1.in",
      });
  }, [motionDisabled, showBubble]);

  const displayedPose =
    motionDisabled && pose.state !== "special"
      ? { state: "idle" as const, frame: 0 }
      : pose;

  return (
    <div
      ref={stageRef}
      id="about-spiderman-stage"
      className="pointer-events-none absolute -top-14 inset-x-0 h-14 z-20"
    >
      {/* Unified Pendulum rendered via Portal to document.body so `#about` overflow-hidden never clips the web */}
      {isClient &&
        createPortal(
          <div
            ref={pendulumRef}
            aria-hidden="true"
            style={{ transformOrigin: "top center", zIndex: 25 }}
            className="pointer-events-none absolute w-14 -translate-x-1/2 opacity-0"
          >
            {/* Web Line attached to the top green dashed border */}
            <div
              ref={webLineRef}
              className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 bg-warm-cream shadow-[0_0_6px_rgba(255,244,220,0.9)]"
            />

            {/* Swinging Spider-Man pinned precisely to the bottom tip of the web line */}
            <div
              ref={swingHeroRef}
              className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center justify-center w-14 h-14 opacity-0"
            >
              <span
                className="inline-flex"
                style={{ transform: `scaleX(${swingDir})` }}
              >
                <PixelSprite
                  hero="spiderman"
                  state="special"
                  frame={0}
                  className="w-14 h-14"
                />
              </span>
            </div>
          </div>,
          document.body,
        )}

      {/* Patrol Button + Upright Speech Bubble on the Orange Border */}
      <div
        ref={posRef}
        className="pointer-events-none absolute bottom-0 left-0 z-20 flex items-end"
      >
        {bubble && (
          <span
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap bg-midnight-navy text-coral-red border-2 border-coral-red px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase shadow-[2px_2px_0_0_var(--rpg-shadow-color)] z-30"
          >
            {bubble}
          </span>
        )}

        <button
          ref={btnRef}
          id="npc-spiderman"
          type="button"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
          aria-label="Spider-Man patrolling the Adventurer Biography border — click to web-swing"
          className="pointer-events-auto relative flex items-end justify-center w-14 h-14 cursor-pointer bg-transparent border-0 p-0 transition-[filter] duration-150 hover:drop-shadow-[0_0_6px_rgba(255,230,109,0.7)] focus-visible:outline-2 focus-visible:outline-pixel-yellow focus-visible:outline-offset-2"
        >
          <span ref={flipRef} className="npc-sprite-flip">
            <PixelSprite
              hero="spiderman"
              state={displayedPose.state}
              frame={displayedPose.frame}
              className="w-14 h-14"
            />
          </span>
        </button>
      </div>
    </div>
  );
}
