"use client";

import { useEffect, useRef } from "react";
import { useDocumentVisible } from "@/lib/motion/global-motion";
import { useFinePointer } from "@/lib/motion/fine-pointer";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

type CursorLabel = "INSPECT" | "OPEN" | "WARP" | "TALK";

const VALID_LABELS = new Set<string>(["INSPECT", "OPEN", "WARP", "TALK"]);
const LERP_FACTOR = 0.24;
const STOP_EPSILON = 0.2;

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

  useEffect(() => {
    const root = rootRef.current;
    const reticle = reticleRef.current;
    const badge = badgeRef.current;
    if (!root || !reticle || !badge) return;

    const resetVisuals = () => {
      root.style.opacity = "0";
      root.style.transform = "translate3d(-100px, -100px, 0)";
      reticle.dataset.state = "idle";
      badge.style.opacity = "0";
      badge.style.transform = "translate3d(0, 4px, 0)";
      badge.textContent = "";
    };

    if (!isActive) {
      resetVisuals();
      return;
    }

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let hasMoved = false;
    let rafId = 0;
    let activeLabel: CursorLabel | "" = "";

    const applyLabel = (next: CursorLabel | "") => {
      if (next === activeLabel) return;
      activeLabel = next;
      if (next) {
        reticle.dataset.state = "active";
        badge.textContent = next;
        badge.style.opacity = "1";
        badge.style.transform = "translate3d(0, 0, 0)";
      } else {
        reticle.dataset.state = "idle";
        badge.style.opacity = "0";
        badge.style.transform = "translate3d(0, 4px, 0)";
      }
    };

    const tick = () => {
      rafId = 0;
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      if (Math.abs(dx) < STOP_EPSILON && Math.abs(dy) < STOP_EPSILON) {
        currentX = targetX;
        currentY = targetY;
        root.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
        return;
      }

      currentX += dx * LERP_FACTOR;
      currentY += dy * LERP_FACTOR;
      root.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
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
        root.style.opacity = "1";
        root.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
      } else if (root.style.opacity !== "1") {
        root.style.opacity = "1";
      }

      const targetEl =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("[data-cursor]")
          : null;
      const rawLabel = targetEl?.dataset.cursor ?? "";
      const nextLabel: CursorLabel | "" = VALID_LABELS.has(rawLabel)
        ? (rawLabel as CursorLabel)
        : "";
      applyLabel(nextLabel);

      scheduleRaf();
    };

    const onPointerLeave = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      hasMoved = false;
      activeLabel = "";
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
    <div
      ref={rootRef}
      aria-hidden="true"
      style={{
        opacity: 0,
        transform: "translate3d(-100px, -100px, 0)",
      }}
      className="pointer-events-none fixed top-0 left-0 z-55 select-none transition-opacity duration-150"
    >
      {/* Retro pixel-art corner reticle centered on pointer */}
      <div
        ref={reticleRef}
        data-state="idle"
        className="group relative -translate-x-1/2 -translate-y-1/2 size-5 transition-transform duration-150 data-[state=active]:scale-125"
      >
        <span className="absolute top-0 left-0 size-1.5 border-t-2 border-l-2 border-turquoise transition-colors duration-150 group-data-[state=active]:border-pixel-yellow" />
        <span className="absolute top-0 right-0 size-1.5 border-t-2 border-r-2 border-turquoise transition-colors duration-150 group-data-[state=active]:border-pixel-yellow" />
        <span className="absolute bottom-0 left-0 size-1.5 border-b-2 border-l-2 border-turquoise transition-colors duration-150 group-data-[state=active]:border-pixel-yellow" />
        <span className="absolute bottom-0 right-0 size-1.5 border-b-2 border-r-2 border-turquoise transition-colors duration-150 group-data-[state=active]:border-pixel-yellow" />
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
  );
}
