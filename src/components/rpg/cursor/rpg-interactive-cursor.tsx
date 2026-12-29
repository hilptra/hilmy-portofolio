"use client";

import { useEffect, useRef } from "react";
import { useDocumentVisible } from "@/lib/motion/global-motion";
import { useFinePointer } from "@/lib/motion/fine-pointer";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

type CursorLabel = "INSPECT" | "OPEN" | "WARP" | "TALK";
type CursorMorphState =
  | "idle"
  | "action"
  | "open"
  | "talk"
  | "warp"
  | "inspect";

const VALID_LABELS = new Set<string>(["INSPECT", "OPEN", "WARP", "TALK"]);
const LABEL_TO_MORPH: Record<CursorLabel, CursorMorphState> = {
  INSPECT: "inspect",
  OPEN: "open",
  WARP: "warp",
  TALK: "talk",
};
const EXCLUDED_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [contenteditable=""], [disabled], [aria-disabled="true"]';
const ACTION_SELECTOR =
  'a[href], button:not(:disabled), [role="button"], .rpg-keyword';
const LERP_FACTOR = 0.24;
const STOP_EPSILON = 0.2;
const TRAIL_COUNT = 8;
const TRAIL_INDEXES = [0, 1, 2, 3, 4, 5, 6, 7] as const;
const TRAIL_HALF = [2.5, 2.5, 2, 2, 2, 1.5, 1.5, 1.5] as const;
const TRAIL_WEIGHTS = [0.58, 0.5, 0.44, 0.38, 0.33, 0.28, 0.24, 0.2] as const;
const TRAIL_MAX_ALPHA = [0.46, 0.39, 0.33, 0.27, 0.22, 0.17, 0.12, 0.08] as const;
const TRAIL_SIZE_CLASSES = [
  "size-[5px] bg-turquoise",
  "size-[5px] bg-turquoise",
  "size-1 bg-pixel-yellow",
  "size-1 bg-turquoise",
  "size-1 bg-turquoise",
  "size-[3px] bg-pixel-yellow",
  "size-[3px] bg-turquoise",
  "size-[3px] bg-turquoise",
] as const;
const TRAIL_FADE_EPSILON = 0.008;

function resolveCursorState(target: EventTarget | null): {
  morph: CursorMorphState;
  label: CursorLabel | "";
} {
  if (!(target instanceof Element)) {
    return { morph: "idle", label: "" };
  }

  const explicitEl = target.closest<HTMLElement>("[data-cursor]");
  const rawLabel = explicitEl?.dataset.cursor ?? "";
  if (VALID_LABELS.has(rawLabel)) {
    const label = rawLabel as CursorLabel;
    return { morph: LABEL_TO_MORPH[label], label };
  }

  if (target.closest(EXCLUDED_SELECTOR)) {
    return { morph: "idle", label: "" };
  }

  const actionEl = target.closest<HTMLElement>(ACTION_SELECTOR);
  if (actionEl && !actionEl.matches(EXCLUDED_SELECTOR)) {
    return { morph: "action", label: "" };
  }

  return { morph: "idle", label: "" };
}

/**
 * Retro pixel-art targeting reticle and contextual micro-label (`INSPECT`,
 * `OPEN`, `WARP`, `TALK`) for desktop fine-pointer users.
 * - Preserves the native cursor at all times (`pointer-events: none`).
 * - Uses direct DOM `translate3d` transforms and an on-demand RAF loop that
 *   stops immediately when the pointer rests (zero permanent RAF).
 */
export function RpgInteractiveCursor() {
  const finePointer = useFinePointer();
  const motionDisabled = useRpgMotionDisabled();
  const documentVisible = useDocumentVisible();
  const isActive = finePointer && !motionDisabled && documentVisible;

  const rootRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const trailRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    const reticle = reticleRef.current;
    const badge = badgeRef.current;
    if (!root || !reticle || !badge) return;

    const trailX = new Float64Array(TRAIL_COUNT);
    const trailY = new Float64Array(TRAIL_COUNT);
    const trailAlpha = new Float64Array(TRAIL_COUNT);
    trailX.fill(-100);
    trailY.fill(-100);

    const resetTrail = () => {
      for (let i = 0; i < TRAIL_COUNT; i++) {
        trailX[i] = -100;
        trailY[i] = -100;
        trailAlpha[i] = 0;
        const node = trailRefs.current[i];
        if (node) {
          node.style.opacity = "0";
          node.style.transform = "translate3d(-100px, -100px, 0)";
        }
      }
    };

    const resetVisuals = () => {
      root.style.opacity = "0";
      root.style.transform = "translate3d(-100px, -100px, 0)";
      reticle.dataset.state = "idle";
      reticle.dataset.morph = "idle";
      badge.style.opacity = "0";
      badge.style.transform = "translate3d(0, 4px, 0)";
      badge.textContent = "";
      resetTrail();
    };

    if (!isActive) {
      resetVisuals();
      return;
    }

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let prevPointerX = -100;
    let prevPointerY = -100;
    let trailEnergy = 0;
    let lastTime = 0;
    let hasMoved = false;
    let rafId = 0;
    let activeLabel: CursorLabel | "" = "";
    let activeMorph: CursorMorphState = "idle";

    const applyState = (
      nextMorph: CursorMorphState,
      nextLabel: CursorLabel | "",
    ) => {
      if (nextMorph !== activeMorph) {
        activeMorph = nextMorph;
        reticle.dataset.morph = nextMorph;
      }

      if (nextLabel === activeLabel) return;
      activeLabel = nextLabel;
      if (nextLabel) {
        reticle.dataset.state = "active";
        badge.textContent = nextLabel;
        badge.style.opacity = "1";
        badge.style.transform = "translate3d(0, 0, 0)";
      } else {
        reticle.dataset.state = "idle";
        badge.style.opacity = "0";
        badge.style.transform = "translate3d(0, 4px, 0)";
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt =
        lastTime > 0
          ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
          : 1 / 60;
      lastTime = now;
      const frameScale = dt * 60;

      const dx = targetX - currentX;
      const dy = targetY - currentY;
      const reticleSettled =
        Math.abs(dx) < STOP_EPSILON && Math.abs(dy) < STOP_EPSILON;

      if (reticleSettled) {
        currentX = targetX;
        currentY = targetY;
      } else {
        const reticleLerp = 1 - Math.pow(1 - LERP_FACTOR, frameScale);
        currentX += dx * reticleLerp;
        currentY += dy * reticleLerp;
      }
      root.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;

      trailEnergy *= Math.exp(-8.5 * dt);
      if (trailEnergy < 0.005) {
        trailEnergy = 0;
      }

      let prevX = currentX;
      let prevY = currentY;
      let anyTrailVisible = false;

      for (let i = 0; i < TRAIL_COUNT; i++) {
        const follow = 1 - Math.pow(1 - TRAIL_WEIGHTS[i], frameScale);
        trailX[i] += (prevX - trailX[i]) * follow;
        trailY[i] += (prevY - trailY[i]) * follow;

        const nodeDist = Math.hypot(prevX - trailX[i], prevY - trailY[i]);
        const targetAlpha =
          Math.min(1, trailEnergy + Math.min(0.7, nodeDist / 24)) *
          TRAIL_MAX_ALPHA[i];

        if (targetAlpha > trailAlpha[i]) {
          trailAlpha[i] +=
            (targetAlpha - trailAlpha[i]) * (1 - Math.exp(-22 * dt));
        } else {
          trailAlpha[i] *= Math.exp(-10.5 * dt);
        }

        const node = trailRefs.current[i];
        if (trailAlpha[i] <= TRAIL_FADE_EPSILON) {
          trailAlpha[i] = 0;
          if (node && node.style.opacity !== "0") {
            node.style.opacity = "0";
          }
        } else {
          anyTrailVisible = true;
          if (node) {
            const scale = 0.45 + 0.55 * (trailAlpha[i] / TRAIL_MAX_ALPHA[i]);
            node.style.opacity = trailAlpha[i].toFixed(3);
            node.style.transform = `translate3d(${(trailX[i] - TRAIL_HALF[i]).toFixed(1)}px, ${(trailY[i] - TRAIL_HALF[i]).toFixed(1)}px, 0) scale(${scale.toFixed(2)})`;
          }
        }

        prevX = trailX[i];
        prevY = trailY[i];
      }

      if (reticleSettled && !anyTrailVisible && trailEnergy === 0) {
        lastTime = 0;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleRaf = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") {
        return;
      }

      targetX = event.clientX;
      targetY = event.clientY;

      if (!hasMoved) {
        hasMoved = true;
        currentX = targetX;
        currentY = targetY;
        prevPointerX = targetX;
        prevPointerY = targetY;
        for (let i = 0; i < TRAIL_COUNT; i++) {
          trailX[i] = targetX;
          trailY[i] = targetY;
        }
        root.style.opacity = "1";
        root.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
      } else {
        if (root.style.opacity !== "1") {
          root.style.opacity = "1";
        }
        const moveDist = Math.hypot(
          targetX - prevPointerX,
          targetY - prevPointerY,
        );
        prevPointerX = targetX;
        prevPointerY = targetY;
        trailEnergy = Math.min(1, trailEnergy + Math.min(0.65, moveDist / 28));
      }

      const { morph, label } = resolveCursorState(event.target);
      applyState(morph, label);

      scheduleRaf();
    };

    const onPointerLeave = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
      trailEnergy = 0;
      hasMoved = false;
      activeLabel = "";
      activeMorph = "idle";
      resetVisuals();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      resetVisuals();
    };
  }, [isActive]);

  if (!isActive) return null;

  return (
    <>
      {/* Dedicated fixed pool of 8 pixel trail nodes layered below reticle & badge */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-54 select-none"
      >
        {TRAIL_INDEXES.map((index) => (
          <span
            key={index}
            ref={(el) => {
              trailRefs.current[index] = el;
            }}
            style={{
              opacity: 0,
              transform: "translate3d(-100px, -100px, 0)",
            }}
            className={`absolute top-0 left-0 rounded-none ${TRAIL_SIZE_CLASSES[index]}`}
          />
        ))}
      </div>

      <div
        ref={rootRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          transform: "translate3d(-100px, -100px, 0)",
        }}
        className="pointer-events-none fixed top-0 left-0 z-55 select-none transition-opacity duration-150"
      >
        {/* Retro pixel-art corner reticle centered on pointer (morph transforms isolated from root) */}
        <div
          ref={reticleRef}
          data-state="idle"
          data-morph="idle"
          className="rpg-cursor-reticle"
        >
          <span className="rpg-cursor-corner rpg-cursor-corner--tl" />
          <span className="rpg-cursor-corner rpg-cursor-corner--tr" />
          <span className="rpg-cursor-corner rpg-cursor-corner--bl" />
          <span className="rpg-cursor-corner rpg-cursor-corner--br" />
          <span className="rpg-cursor-crosshair" />
        </div>

        {/* Contextual micro-label */}
        <span
          ref={badgeRef}
          style={{
            opacity: 0,
            transform: "translate3d(0, 4px, 0)",
          }}
          className="absolute top-3.5 left-3.5 inline-block whitespace-nowrap rounded-xs border border-pixel-yellow bg-midnight-navy/95 px-1.5 py-0.5 font-label text-[10px] font-bold tracking-wider text-pixel-yellow rpg-shadow transition-[opacity,transform] duration-120"
        />
      </div>
    </>
  );
}
