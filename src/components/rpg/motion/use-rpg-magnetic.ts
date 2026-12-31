"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { useFinePointer } from "@/lib/motion/fine-pointer";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

export interface RpgMagneticOptions {
  /** Maximum translation in px along each axis (clamped to 1..6). */
  strength?: number;
}

const DEFAULT_STRENGTH = 5;
const MAX_STRENGTH = 6;
const LERP_FACTOR = 0.22;
const STOP_EPSILON = 0.08;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Subtle magnetic pointer attraction for primary Pixel RPG CTAs.
 * - Uses the CSS `translate` property so it composes cleanly with
 *   `.rpg-btn-press:active` (`transform`) and `useRpgTilt` (`highlightOnly`).
 * - Active only on fine pointers when motion is enabled; stops its RAF loop
 *   immediately once settled at target or neutral `(0, 0)`.
 */
export function useRpgMagnetic<T extends HTMLElement>(
  ref: RefObject<T | null>,
  options?: RpgMagneticOptions,
): void {
  const finePointer = useFinePointer();
  const motionDisabled = useRpgMotionDisabled();
  const strength = clamp(options?.strength ?? DEFAULT_STRENGTH, 1, MAX_STRENGTH);

  const rafRef = useRef<number>(0);
  const rectRef = useRef<DOMRect | null>(null);
  const hoveringRef = useRef(false);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });

  const stopRaf = useCallback(() => {
    if (rafRef.current !== 0) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const resetImmediate = useCallback(() => {
    stopRaf();
    hoveringRef.current = false;
    rectRef.current = null;
    targetRef.current = { x: 0, y: 0 };
    currentRef.current = { x: 0, y: 0 };
    const el = ref.current;
    if (el) {
      el.style.removeProperty("translate");
    }
  }, [ref, stopRaf]);

  useEffect(() => {
    const el = ref.current;
    if (!el || motionDisabled || !finePointer) {
      resetImmediate();
      return;
    }

    const invalidateRect = () => {
      rectRef.current = null;
    };

    const tick = () => {
      rafRef.current = 0;
      const node = ref.current;
      if (!node) return;

      const target = targetRef.current;
      const current = currentRef.current;
      const dx = target.x - current.x;
      const dy = target.y - current.y;

      if (Math.abs(dx) < STOP_EPSILON && Math.abs(dy) < STOP_EPSILON) {
        current.x = target.x;
        current.y = target.y;
        if (!hoveringRef.current && target.x === 0 && target.y === 0) {
          node.style.removeProperty("translate");
        } else {
          node.style.translate = `${current.x.toFixed(2)}px ${current.y.toFixed(2)}px`;
        }
        return;
      }

      current.x += dx * LERP_FACTOR;
      current.y += dy * LERP_FACTOR;
      node.style.translate = `${current.x.toFixed(2)}px ${current.y.toFixed(2)}px`;
      rafRef.current = window.requestAnimationFrame(tick);
    };

    const scheduleRaf = () => {
      if (rafRef.current === 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const updateTargetFromPointer = (clientX: number, clientY: number) => {
      const rect = rectRef.current ?? el.getBoundingClientRect();
      rectRef.current = rect;
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = clamp((clientX - rect.left) / rect.width - 0.5, -0.5, 0.5) * 2;
      const ny = clamp((clientY - rect.top) / rect.height - 0.5, -0.5, 0.5) * 2;
      targetRef.current = { x: nx * strength, y: ny * strength };
      scheduleRaf();
    };

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      hoveringRef.current = true;
      rectRef.current = el.getBoundingClientRect();
      updateTargetFromPointer(event.clientX, event.clientY);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      if (!hoveringRef.current) hoveringRef.current = true;
      updateTargetFromPointer(event.clientX, event.clientY);
    };

    const onPointerLeave = () => {
      hoveringRef.current = false;
      rectRef.current = null;
      targetRef.current = { x: 0, y: 0 };
      scheduleRaf();
    };

    el.addEventListener("pointerenter", onPointerEnter, { passive: true });
    el.addEventListener("pointermove", onPointerMove, { passive: true });
    el.addEventListener("pointerleave", onPointerLeave);
    el.addEventListener("pointercancel", onPointerLeave);
    window.addEventListener("scroll", invalidateRect, { passive: true });
    window.addEventListener("resize", invalidateRect, { passive: true });

    return () => {
      el.removeEventListener("pointerenter", onPointerEnter);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
      el.removeEventListener("pointercancel", onPointerLeave);
      window.removeEventListener("scroll", invalidateRect);
      window.removeEventListener("resize", invalidateRect);
      resetImmediate();
    };
  }, [finePointer, motionDisabled, ref, resetImmediate, strength]);
}
