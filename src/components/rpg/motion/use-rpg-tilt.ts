"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { useFinePointer } from "@/lib/motion/fine-pointer";
import { notifyRpgTargetTransform } from "@/lib/rpg/cursor-sync";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

const DEFAULT_MAX_TILT = 3.8;
const MAX_ALLOWED_TILT = 10;
const DEFAULT_PERSPECTIVE = 900;
const DEFAULT_HOVER_SCALE = 1;
const MAX_HOVER_SCALE = 1.05;
const DEFAULT_SMOOTHING = 0.16;
const SETTLE_EPSILON = 0.02;
const SCALE_SETTLE_EPSILON = 0.0008;

export interface RpgTiltOptions {
  /** Resets tilt immediately when identity changes (e.g. paginated project slug). */
  resetKey?: string | number;
  /** Maximum tilt angle in degrees (clamped between 1 and 10 deg). */
  maxTilt?: number;
  /** CSS perspective distance in px (clamped between 320 and 2000 px). */
  perspective?: number;
  /** Optional subtle scale elevation while pointer hovers (clamped between 1 and 1.05). */
  hoverScale?: number;
  /** Interpolation smoothing factor per 60fps frame (clamped between 0.06 and 0.4). */
  smoothing?: number;
  /** Updates pointer highlight CSS variables only without writing `transform`. */
  highlightOnly?: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function clearRpgTiltStyles(el: HTMLElement, highlightOnly: boolean): void {
  if (!highlightOnly) {
    el.style.removeProperty("transform");
    el.style.removeProperty("will-change");
  }
  el.style.removeProperty("--rpg-tilt-gx");
  el.style.removeProperty("--rpg-tilt-gy");
  el.style.removeProperty("--rpg-tilt-glow");
}

/**
 * Subtle 3D tilt & pointer-position highlight for Pixel RPG cards.
 * - Gated behind `useFinePointer()` (`(hover: hover) and (pointer: fine)`)
 *   and disabled when Motion Off or `prefers-reduced-motion` is active.
 * - Zero React state updates on pointermove; caches `getBoundingClientRect`
 *   on `pointerenter` and invalidates on scroll/resize.
 * - Runs `requestAnimationFrame` on-demand and clears `will-change` on settle.
 */
export function useRpgTilt<T extends HTMLElement>(
  ref: RefObject<T | null>,
  options?: RpgTiltOptions,
): void {
  const motionDisabled = useRpgMotionDisabled();
  const isFinePointer = useFinePointer();

  const resetKey = options?.resetKey;
  const maxTilt = clamp(
    options?.maxTilt ?? DEFAULT_MAX_TILT,
    1,
    MAX_ALLOWED_TILT,
  );
  const perspective = clamp(
    options?.perspective ?? DEFAULT_PERSPECTIVE,
    320,
    2000,
  );
  const hoverScale = clamp(
    options?.hoverScale ?? DEFAULT_HOVER_SCALE,
    1,
    MAX_HOVER_SCALE,
  );
  const smoothing = clamp(options?.smoothing ?? DEFAULT_SMOOTHING, 0.06, 0.4);
  const highlightOnly = options?.highlightOnly ?? false;

  const rafRef = useRef<number>(0);
  const rectRef = useRef<DOMRect | null>(null);
  const isHoveringRef = useRef(false);
  const targetRef = useRef({ rx: 0, ry: 0, scale: 1, gx: 50, gy: 50, glow: 0 });
  const currentRef = useRef({ rx: 0, ry: 0, scale: 1, gx: 50, gy: 50, glow: 0 });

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
    targetRef.current = { rx: 0, ry: 0, scale: 1, gx: 50, gy: 50, glow: 0 };
    currentRef.current = { rx: 0, ry: 0, scale: 1, gx: 50, gy: 50, glow: 0 };
    const el = ref.current;
    if (el) {
      clearRpgTiltStyles(el, highlightOnly);
    }
  }, [highlightOnly, ref, stopRaf]);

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

      cur.rx += (target.rx - cur.rx) * smoothing;
      cur.ry += (target.ry - cur.ry) * smoothing;
      cur.scale += (target.scale - cur.scale) * smoothing;
      cur.gx += (target.gx - cur.gx) * smoothing;
      cur.gy += (target.gy - cur.gy) * smoothing;
      cur.glow += (target.glow - cur.glow) * smoothing;

      if (
        !isHoveringRef.current &&
        (highlightOnly ||
          (Math.abs(cur.rx) < SETTLE_EPSILON &&
            Math.abs(cur.ry) < SETTLE_EPSILON &&
            Math.abs(cur.scale - 1) < SCALE_SETTLE_EPSILON)) &&
        cur.glow < 0.005
      ) {
        cur.rx = 0;
        cur.ry = 0;
        cur.scale = 1;
        cur.glow = 0;
        clearRpgTiltStyles(node, highlightOnly);
        stopRaf();
        return;
      }

      if (!highlightOnly) {
        const scaleSuffix =
          Math.abs(cur.scale - 1) > 0.0004
            ? ` scale3d(${cur.scale.toFixed(4)}, ${cur.scale.toFixed(4)}, 1)`
            : "";
        node.style.transform = `perspective(${perspective}px) rotateX(${cur.rx.toFixed(3)}deg) rotateY(${cur.ry.toFixed(3)}deg)${scaleSuffix}`;
        notifyRpgTargetTransform(node);
      }
      node.style.setProperty("--rpg-tilt-gx", `${cur.gx.toFixed(1)}%`);
      node.style.setProperty("--rpg-tilt-gy", `${cur.gy.toFixed(1)}%`);
      node.style.setProperty("--rpg-tilt-glow", cur.glow.toFixed(3));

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
        rx: highlightOnly ? 0 : (0.5 - ny) * 2 * maxTilt,
        ry: highlightOnly ? 0 : (nx - 0.5) * 2 * maxTilt,
        scale: highlightOnly ? 1 : hoverScale,
        gx: nx * 100,
        gy: ny * 100,
        glow: 1,
      };
    };

    let globalListenersAttached = false;

    const invalidateRect = () => {
      rectRef.current = null;
    };

    const detachGlobalListeners = () => {
      if (!globalListenersAttached) return;
      globalListenersAttached = false;
      window.removeEventListener("scroll", invalidateRect);
      window.removeEventListener("resize", invalidateRect);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        detachGlobalListeners();
        resetImmediate();
      }
    };

    const attachGlobalListeners = () => {
      if (globalListenersAttached) return;
      globalListenersAttached = true;
      window.addEventListener("scroll", invalidateRect, { passive: true });
      window.addEventListener("resize", invalidateRect, { passive: true });
      document.addEventListener("visibilitychange", onVisibilityChange);
    };

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      isHoveringRef.current = true;
      rectRef.current = el.getBoundingClientRect();
      if (!highlightOnly) {
        el.style.willChange = "transform";
      }
      attachGlobalListeners();
      updateTargetFromPointer(event);
      scheduleTick();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      isHoveringRef.current = true;
      if (!highlightOnly && !el.style.willChange) {
        el.style.willChange = "transform";
      }
      attachGlobalListeners();
      updateTargetFromPointer(event);
      scheduleTick();
    };

    const onPointerLeave = () => {
      isHoveringRef.current = false;
      rectRef.current = null;
      detachGlobalListeners();
      targetRef.current = { rx: 0, ry: 0, scale: 1, gx: 50, gy: 50, glow: 0 };
      scheduleTick();
    };

    const onPointerCancel = () => {
      detachGlobalListeners();
      resetImmediate();
    };

    el.addEventListener("pointerenter", onPointerEnter, { passive: true });
    el.addEventListener("pointermove", onPointerMove, { passive: true });
    el.addEventListener("pointerleave", onPointerLeave);
    el.addEventListener("pointercancel", onPointerCancel);

    return () => {
      el.removeEventListener("pointerenter", onPointerEnter);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
      el.removeEventListener("pointercancel", onPointerCancel);
      detachGlobalListeners();
      resetImmediate();
    };
  }, [
    highlightOnly,
    hoverScale,
    isFinePointer,
    maxTilt,
    motionDisabled,
    perspective,
    ref,
    resetImmediate,
    smoothing,
    stopRaf,
  ]);
}
