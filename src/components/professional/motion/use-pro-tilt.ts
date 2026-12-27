"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import {
  useFinePointer,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";

const DEFAULT_MAX_TILT = 5;
const DEFAULT_PERSPECTIVE = 900;
const LERP_FACTOR = 0.16;
const SETTLE_EPSILON = 0.02;

export interface ProTiltOptions {
  /** Resets tilt immediately when identity changes (e.g. active project slug). */
  resetKey?: string;
  /** Maximum tilt angle in degrees (clamped to <= 5deg). */
  maxTilt?: number;
  /** CSS perspective distance in px. */
  perspective?: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function clearTiltStyles(el: HTMLElement): void {
  el.style.removeProperty("transform");
  el.style.removeProperty("will-change");
  el.style.removeProperty("--pro-tilt-gx");
  el.style.removeProperty("--pro-tilt-gy");
  el.style.removeProperty("--pro-tilt-glow");
}

/**
 * Subtle 3D tilt & pointer-following highlight for Professional Mode cards.
 * - Strictly gated behind `(hover: hover) and (pointer: fine)` and disabled
 *   when Motion Off or `prefers-reduced-motion` is active.
 * - Zero React state updates per move; caches `getBoundingClientRect` on enter.
 * - Runs `requestAnimationFrame` on-demand and clears `will-change` when settled.
 */
export function useProTilt<T extends HTMLElement>(
  ref: RefObject<T | null>,
  options?: ProTiltOptions,
): void {
  const motionDisabled = useProMotionDisabled();
  const isFinePointer = useFinePointer();

  const resetKey = options?.resetKey;
  const maxTilt = clamp(options?.maxTilt ?? DEFAULT_MAX_TILT, 1, 5);
  const perspective = options?.perspective ?? DEFAULT_PERSPECTIVE;

  const rafRef = useRef<number>(0);
  const rectRef = useRef<DOMRect | null>(null);
  const isHoveringRef = useRef(false);
  const targetRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, glow: 0 });
  const currentRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, glow: 0 });

  const stopRaf = useCallback(() => {
    if (rafRef.current !== 0) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const resetImmediate = useCallback(() => {
    stopRaf();
    isHoveringRef.current = false;
    rectRef.current = null;
    targetRef.current = { rx: 0, ry: 0, gx: 50, gy: 50, glow: 0 };
    currentRef.current = { rx: 0, ry: 0, gx: 50, gy: 50, glow: 0 };
    const el = ref.current;
    if (el) {
      clearTiltStyles(el);
    }
  }, [ref, stopRaf]);

  useEffect(() => {
    resetImmediate();
  }, [resetKey, resetImmediate]);

  useEffect(() => {
    const el = ref.current;
    if (!el || motionDisabled || !isFinePointer) {
      resetImmediate();
      return;
    }

    const tick = () => {
      const node = ref.current;
      if (!node || !node.isConnected) {
        stopRaf();
        return;
      }

      const target = targetRef.current;
      const cur = currentRef.current;

      cur.rx += (target.rx - cur.rx) * LERP_FACTOR;
      cur.ry += (target.ry - cur.ry) * LERP_FACTOR;
      cur.gx += (target.gx - cur.gx) * LERP_FACTOR;
      cur.gy += (target.gy - cur.gy) * LERP_FACTOR;
      cur.glow += (target.glow - cur.glow) * LERP_FACTOR;

      if (
        !isHoveringRef.current &&
        Math.abs(cur.rx) < SETTLE_EPSILON &&
        Math.abs(cur.ry) < SETTLE_EPSILON &&
        cur.glow < 0.005
      ) {
        cur.rx = 0;
        cur.ry = 0;
        cur.glow = 0;
        clearTiltStyles(node);
        stopRaf();
        return;
      }

      node.style.transform = `perspective(${perspective}px) rotateX(${cur.rx.toFixed(3)}deg) rotateY(${cur.ry.toFixed(3)}deg)`;
      node.style.setProperty("--pro-tilt-gx", `${cur.gx.toFixed(1)}%`);
      node.style.setProperty("--pro-tilt-gy", `${cur.gy.toFixed(1)}%`);
      node.style.setProperty("--pro-tilt-glow", cur.glow.toFixed(3));

      rafRef.current = window.requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      if (rafRef.current === 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const updateTargetFromPointer = (event: PointerEvent) => {
      let rect = rectRef.current;
      if (!rect) {
        rect = el.getBoundingClientRect();
        rectRef.current = rect;
      }
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp((event.clientY - rect.top) / rect.height, 0, 1);

      targetRef.current = {
        rx: (0.5 - ny) * 2 * maxTilt,
        ry: (nx - 0.5) * 2 * maxTilt,
        gx: nx * 100,
        gy: ny * 100,
        glow: 1,
      };
    };

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      isHoveringRef.current = true;
      rectRef.current = el.getBoundingClientRect();
      el.style.willChange = "transform";
      updateTargetFromPointer(event);
      scheduleTick();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      isHoveringRef.current = true;
      if (!el.style.willChange) {
        el.style.willChange = "transform";
      }
      updateTargetFromPointer(event);
      scheduleTick();
    };

    const onPointerLeave = () => {
      isHoveringRef.current = false;
      rectRef.current = null;
      targetRef.current = { rx: 0, ry: 0, gx: 50, gy: 50, glow: 0 };
      scheduleTick();
    };

    const onPointerCancel = () => {
      resetImmediate();
    };

    const invalidateRect = () => {
      rectRef.current = null;
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        resetImmediate();
      }
    };

    el.addEventListener("pointerenter", onPointerEnter, { passive: true });
    el.addEventListener("pointermove", onPointerMove, { passive: true });
    el.addEventListener("pointerleave", onPointerLeave);
    el.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("scroll", invalidateRect, { passive: true });
    window.addEventListener("resize", invalidateRect, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      el.removeEventListener("pointerenter", onPointerEnter);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
      el.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("scroll", invalidateRect);
      window.removeEventListener("resize", invalidateRect);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resetImmediate();
    };
  }, [
    isFinePointer,
    maxTilt,
    motionDisabled,
    perspective,
    ref,
    resetImmediate,
    stopRaf,
  ]);
}
