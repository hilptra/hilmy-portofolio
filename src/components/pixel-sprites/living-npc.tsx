"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { useFinePointer } from "@/lib/motion/fine-pointer";
import {
  useDocumentVisible,
  useGlobalMotionPaused,
} from "@/lib/motion/global-motion";
import { gsap } from "@/lib/motion/gsap";
import {
  getRpgReducedMotionSnapshot,
  useRpgReducedMotion,
} from "@/lib/rpg/reduced-motion";
import type { HeroSpriteKey, HeroSpriteState } from "./hero-sprites";
import { PixelSprite } from "./pixel-sprite";

export type LivingNpcSpecialType =
  | "default"
  | "ironman-boost"
  | "spiderman-swing"
  | "hulk-smash";

export interface LivingNpcProps {
  id: string;
  hero: HeroSpriteKey;
  initialState?: HeroSpriteState;
  startX?: number;
  startY?: number;
  dir?: 1 | -1;
  speed?: number;
  frameMs?: number;
  actionDelay?: number;
  specialDuration?: number;
  hoverText: string;
  specialText: string;
  particleColors: readonly string[];
  particleCount?: number;
  particleSpreadY?: number;
  maxXOverride?: number;
  canExit?: boolean;
  sinusY?: boolean;
  specialType?: LivingNpcSpecialType;
  motionPaused?: boolean;
  ariaLabel: string;
  bubbleClassName?: string;
  spriteClassName?: string;
  className?: string;
  prefixContent?: ReactNode;
  webLineId?: string;
  cursorContainerRef?: RefObject<HTMLElement | null>;
  externalBubble?: { text: string; key: number } | null;
  externalSpecialKey?: number;
  onSpecialClick?: () => void;
}

/**
 * Reusable Living Pixel NPC driven by a single IntersectionObserver-gated
 * requestAnimationFrame loop per mounted NPC. Movement and facing mutate
 * DOM transforms directly via refs to avoid per-frame React re-renders.
 */
export function LivingNpc({
  id,
  hero,
  initialState = "walk",
  startX = 24,
  startY = 0,
  dir: initialDir = 1,
  speed = 48,
  frameMs = 230,
  actionDelay = 3800,
  specialDuration = 1050,
  hoverText,
  specialText,
  particleColors,
  particleCount = 6,
  particleSpreadY = -24,
  maxXOverride,
  canExit = false,
  sinusY = false,
  specialType = "default",
  motionPaused = false,
  ariaLabel,
  bubbleClassName = "border-pixel-yellow text-pixel-yellow",
  spriteClassName = "w-14 h-14",
  className = "",
  prefixContent,
  webLineId,
  cursorContainerRef,
  externalBubble,
  externalSpecialKey = 0,
  onSpecialClick,
}: LivingNpcProps) {
  const elRef = useRef<HTMLButtonElement>(null);
  const flipRef = useRef<HTMLSpanElement>(null);
  const bubbleRef = useRef<HTMLSpanElement>(null);

  const docVisible = useDocumentVisible();
  const prefersReduced = useRpgReducedMotion();
  const finePointer = useFinePointer();
  const stageWidthRef = useRef(800);
  const [inView, setInView] = useState(true);
  const [spritePose, setSpritePose] = useState<{
    state: HeroSpriteState;
    frame: number;
  }>({ state: initialState, frame: 0 });

  const simRef = useRef({
    x: startX,
    y: startY,
    dir: initialDir as 1 | -1,
    state: initialState,
    frame: 0,
    pausedByHover: false,
    busy: false,
    lastFrameTime: 0,
    lastStepTime: 0,
    nextActionAt: 0,
    inView: true,
    prefersReduced: false,
  });

  const timersRef = useRef<{
    bubble: number | null;
    special: number | null;
    particles: number[];
  }>({ bubble: null, special: null, particles: [] });

  const activeTweenRef = useRef<gsap.core.Tween | gsap.core.Timeline | null>(
    null,
  );
  const globalPaused = useGlobalMotionPaused();
  const effectivePaused = motionPaused || globalPaused || prefersReduced;
  const motionPausedRef = useRef(effectivePaused);

  useEffect(() => {
    motionPausedRef.current = effectivePaused;
  }, [effectivePaused]);

  function showBubble(text: string, ms = 1200) {
    const bubble = bubbleRef.current;
    if (!bubble) return;
    bubble.textContent = text;
    bubble.classList.add("is-visible");
    if (timersRef.current.bubble !== null) {
      window.clearTimeout(timersRef.current.bubble);
    }
    timersRef.current.bubble = window.setTimeout(() => {
      bubble.classList.remove("is-visible");
      timersRef.current.bubble = null;
    }, ms);
  }

  function spawnParticles() {
    const el = elRef.current;
    const sim = simRef.current;
    if (
      sim.prefersReduced ||
      motionPausedRef.current ||
      !el ||
      !el.parentElement
    ) {
      return;
    }

    const parent = el.parentElement;
    const rect = el.getBoundingClientRect();
    const pRect = parent.getBoundingClientRect();
    const cx = rect.left - pRect.left + rect.width / 2;
    const cy = rect.top - pRect.top + rect.height / 2;

    for (let i = 0; i < particleCount; i += 1) {
      const dot = document.createElement("span");
      dot.className = "npc-particle w-2 h-2 rounded-xs";
      dot.style.backgroundColor =
        particleColors[i % particleColors.length] ?? "#FFE66D";
      dot.style.left = `${cx}px`;
      dot.style.top = `${cy}px`;
      dot.style.setProperty(
        "--px-dx",
        `${((Math.random() - 0.5) * 44).toFixed(0)}px`,
      );
      dot.style.setProperty(
        "--px-dy",
        `${(particleSpreadY + (Math.random() - 0.5) * 20).toFixed(0)}px`,
      );
      parent.appendChild(dot);

      const tid = window.setTimeout(() => {
        dot.remove();
      }, 540);
      timersRef.current.particles.push(tid);
    }
  }

  function triggerSpecial(fromClick = false) {
    const sim = simRef.current;
    if (sim.busy) return;

    sim.busy = true;
    sim.state = "special";
    setSpritePose({ state: "special", frame: 0 });
    showBubble(specialText, Math.max(1100, specialDuration));
    if (fromClick) {
      onSpecialClick?.();
    }
    spawnParticles();

    const motionActive = !sim.prefersReduced && !motionPausedRef.current;

    if (motionActive && specialType === "ironman-boost") {
      const stageW = Math.max(80, stageWidthRef.current - 80);
      const destX =
        sim.x < stageW / 2 ? Math.max(40, stageW - 40) : 40;
      sim.dir = destX > sim.x ? 1 : -1;
      if (flipRef.current) {
        flipRef.current.style.transform = `scaleX(${sim.dir})`;
      }
      activeTweenRef.current?.kill();
      activeTweenRef.current = gsap
        .timeline()
        .to(sim, { y: -14, duration: 0.25, ease: "power2.out" })
        .to(sim, { x: destX, duration: 0.95, ease: "power2.inOut" })
        .to(sim, { y: 0, duration: 0.25, ease: "power2.in" });
    } else if (motionActive && specialType === "spiderman-swing") {
      const webLine = webLineId ? document.getElementById(webLineId) : null;
      const stageW = Math.max(80, stageWidthRef.current - 64);
      const targetX = Math.max(
        24,
        Math.min(stageW, sim.x + sim.dir * 180),
      );

      if (webLine) {
        webLine.classList.remove("hidden");
        webLine.style.left = `${sim.x + 22}px`;
      }

      activeTweenRef.current?.kill();
      activeTweenRef.current = gsap.to(sim, {
        x: targetX,
        duration: 0.9,
        ease: "power1.inOut",
        onUpdate: () => {
          sim.y = -Math.sin((sim.x / Math.max(1, targetX)) * Math.PI) * 28;
          if (webLine) {
            webLine.style.left = `${sim.x + 22}px`;
          }
        },
        onComplete: () => {
          sim.y = 0;
          sim.state = "jump";
          setSpritePose({ state: "jump", frame: 0 });
          if (webLine) {
            webLine.classList.add("hidden");
          }
          spawnParticles();
        },
      });
    } else if (motionActive && specialType === "hulk-smash") {
      activeTweenRef.current?.kill();
      activeTweenRef.current = gsap
        .timeline()
        .to(sim, {
          y: -26,
          duration: 0.28,
          ease: "power2.out",
          onStart: () => {
            sim.state = "jump";
            setSpritePose({ state: "jump", frame: 0 });
          },
        })
        .to(sim, {
          y: 0,
          duration: 0.22,
          ease: "power3.in",
          onComplete: () => {
            sim.state = "special";
            setSpritePose({ state: "special", frame: 0 });
            spawnParticles();
          },
        });
    }

    if (timersRef.current.special !== null) {
      window.clearTimeout(timersRef.current.special);
    }
    timersRef.current.special = window.setTimeout(() => {
      sim.busy = false;
      const restState =
        sim.pausedByHover || motionPausedRef.current || sim.prefersReduced
          ? "idle"
          : initialState;
      sim.state = restState;
      sim.nextActionAt = performance.now() + actionDelay;
      setSpritePose({ state: restState, frame: sim.frame });
      timersRef.current.special = null;
    }, specialDuration);
  }

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const sim = simRef.current;
    el.style.transform = `translate3d(${sim.x.toFixed(1)}px, ${sim.y.toFixed(1)}px, 0)`;

    sim.prefersReduced = getRpgReducedMotionSnapshot();

    const stage = el.parentElement;
    if (stage && stage.clientWidth > 0) {
      stageWidthRef.current = stage.clientWidth;
    }
    let observer: IntersectionObserver | null = null;
    if (stage && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const nextInView = entries[0]?.isIntersecting ?? true;
          sim.inView = nextInView;
          setInView(nextInView);
        },
        { rootMargin: "120px" },
      );
      observer.observe(stage);
    }

    const timers = timersRef.current;
    return () => {
      observer?.disconnect();
      activeTweenRef.current?.kill();
      if (timers.bubble !== null) window.clearTimeout(timers.bubble);
      if (timers.special !== null) window.clearTimeout(timers.special);
      timers.particles.forEach((tid) => window.clearTimeout(tid));
    };
    // Static stage config props do not change after mount.
  }, []);

  useEffect(() => {
    simRef.current.prefersReduced = prefersReduced;
  }, [prefersReduced]);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const sim = simRef.current;
    const stage = el.parentElement;

    if (effectivePaused || !inView || !docVisible) {
      activeTweenRef.current?.kill();
      activeTweenRef.current = null;
      if (timersRef.current.special !== null) {
        window.clearTimeout(timersRef.current.special);
        timersRef.current.special = null;
      }
      if (webLineId) {
        document.getElementById(webLineId)?.classList.add("hidden");
      }
      sim.busy = false;
      sim.y = startY;
      sim.state = "idle";
      sim.frame = 0;
      el.style.transform = `translate3d(${sim.x.toFixed(1)}px, ${sim.y.toFixed(1)}px, 0)`;
      if (flipRef.current) {
        flipRef.current.style.transform = `scaleX(${sim.dir})`;
      }
      const resetRaf = window.requestAnimationFrame(() => {
        setSpritePose((prev) =>
          prev.state === "idle" && prev.frame === 0
            ? prev
            : { state: "idle", frame: 0 },
        );
      });
      return () => {
        window.cancelAnimationFrame(resetRaf);
      };
    }

    const updateStageWidth = () => {
      if (!stage) return;
      const nextWidth = stage.clientWidth;
      if (nextWidth > 0) {
        stageWidthRef.current = nextWidth;
      }
    };
    updateStageWidth();

    let resizeObserver: ResizeObserver | null = null;
    if (stage && "ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(updateStageWidth);
      resizeObserver.observe(stage);
    }

    const nowStart = performance.now();
    sim.lastStepTime = nowStart;
    sim.lastFrameTime = nowStart;
    sim.nextActionAt = nowStart + actionDelay;

    if (!sim.busy) {
      sim.state = sim.pausedByHover || sim.prefersReduced ? "idle" : initialState;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (!sim.prefersReduced && !motionPausedRef.current && sim.inView) {
        const dt = sim.lastStepTime
          ? Math.min(0.05, (now - sim.lastStepTime) / 1000)
          : 0.016;
        sim.lastStepTime = now;

        if (now - sim.lastFrameTime >= frameMs) {
          sim.lastFrameTime = now;
          sim.frame = (sim.frame + 1) % 6;
        }

        if (!sim.pausedByHover && !sim.busy && sim.state === "walk") {
          const stageW = stageWidthRef.current;
          const maxX = maxXOverride ?? Math.max(80, stageW - 64);
          sim.x += sim.dir * speed * dt;

          if (canExit) {
            if (sim.x > stageW + 64) sim.x = -64;
            else if (sim.x < -64) sim.x = stageW + 64;
          } else {
            if (sim.x >= maxX) {
              sim.x = maxX;
              sim.dir = -1;
            } else if (sim.x <= 8) {
              sim.x = 8;
              sim.dir = 1;
            }
          }
        }

        if (sinusY && !sim.busy) {
          sim.y = Math.sin(now / 360) * 5;
        }

        if (!sim.pausedByHover && !sim.busy && now >= sim.nextActionAt) {
          const roll = Math.random();
          if (roll < 0.32) {
            triggerSpecial();
          } else if (roll < 0.52 && specialType === "spiderman-swing") {
            sim.state = "jump";
            setSpritePose((prev) =>
              prev.state === "jump" ? prev : { state: "jump", frame: 0 },
            );
            sim.nextActionAt = now + 750;
          } else if (roll < 0.7) {
            sim.state = "idle";
            setSpritePose((prev) =>
              prev.state === "idle" ? prev : { state: "idle", frame: 0 },
            );
            sim.nextActionAt = now + 1400;
          } else {
            sim.state = "walk";
            setSpritePose((prev) =>
              prev.state === "walk" ? prev : { state: "walk", frame: 0 },
            );
            sim.nextActionAt = now + 2600 + Math.random() * 1400;
          }
        }

        const bobY =
          sim.state === "walk"
            ? sim.frame % 2 === 0
              ? -1
              : 0.7
            : sim.state === "idle" && sim.frame % 2 === 1
              ? -0.8
              : 0;
        el.style.transform = `translate3d(${sim.x.toFixed(1)}px, ${sim.y.toFixed(1)}px, 0)`;
        if (flipRef.current) {
          flipRef.current.style.transform = `scaleX(${sim.dir}) translateY(${bobY}px)`;
        }
      } else {
        sim.lastStepTime = now;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
    };
    // Static stage config props do not change after mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectivePaused, inView, docVisible]);

  useEffect(() => {
    if (!finePointer || effectivePaused) {
      simRef.current.pausedByHover = false;
      return;
    }
    const container = cursorContainerRef?.current;
    if (!container) return;

    const onMouseMove = (event: MouseEvent) => {
      const sim = simRef.current;
      const el = elRef.current;
      if (sim.busy || !el || motionPausedRef.current || sim.prefersReduced) return;
      const r = el.getBoundingClientRect();
      sim.dir = event.clientX < r.left + r.width / 2 ? -1 : 1;
      if (flipRef.current) {
        flipRef.current.style.transform = `scaleX(${sim.dir})`;
      }
    };

    container.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => container.removeEventListener("mousemove", onMouseMove);
  }, [cursorContainerRef, effectivePaused, finePointer]);

  useEffect(() => {
    if (!externalBubble) return;
    showBubble(externalBubble.text, 1300);
  }, [externalBubble]);

  useEffect(() => {
    if (externalSpecialKey <= 0) return;
    triggerSpecial(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalSpecialKey]);

  function handleMouseEnter(event: React.MouseEvent<HTMLButtonElement>) {
    if (!finePointer) return;
    const sim = simRef.current;
    const el = elRef.current;
    sim.pausedByHover = true;
    if (el && !motionPausedRef.current && !sim.prefersReduced) {
      const r = el.getBoundingClientRect();
      sim.dir = event.clientX < r.left + r.width / 2 ? -1 : 1;
      if (flipRef.current) {
        flipRef.current.style.transform = `scaleX(${sim.dir})`;
      }
    }
    if (!sim.busy) {
      sim.state = "idle";
      setSpritePose({ state: "idle", frame: 0 });
    }
    showBubble(hoverText, 1100);
  }

  function handleMouseLeave() {
    const sim = simRef.current;
    sim.pausedByHover = false;
    if (!sim.busy) {
      const nextState =
        motionPausedRef.current || sim.prefersReduced ? "idle" : initialState;
      sim.state = nextState;
      setSpritePose({ state: nextState, frame: sim.frame });
    }
  }

  return (
    <button
      ref={elRef}
      id={id}
      type="button"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => triggerSpecial(true)}
      aria-label={ariaLabel}
      className={`living-npc pointer-events-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${className}`}
    >
      <span
        ref={bubbleRef}
        aria-hidden="true"
        className={`npc-bubble px-2 py-0.5 rounded-xs bg-midnight-navy border font-label text-label-sm ${bubbleClassName}`}
      >
        {specialText}
      </span>
      <span ref={flipRef} className="npc-sprite-flip">
        {prefixContent}
        <PixelSprite
          hero={hero}
          state={spritePose.state}
          frame={spritePose.frame}
          className={spriteClassName}
        />
      </span>
    </button>
  );
}
