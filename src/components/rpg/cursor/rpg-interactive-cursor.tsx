"use client";

import { useEffect, useRef } from "react";
import { useDocumentVisible } from "@/lib/motion/global-motion";
import { useFinePointer } from "@/lib/motion/fine-pointer";
import { subscribeRpgTargetTransform } from "@/lib/rpg/cursor-sync";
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
const INTERACTIVE_TARGET_SELECTOR = [
  "a[href]",
  "button:not(:disabled)",
  "input:not(:disabled)",
  "select:not(:disabled)",
  "textarea:not(:disabled)",
  '[role="button"]',
  '[role="tab"]',
  '[role="checkbox"]',
  '[role="radio"]',
  "[aria-haspopup]",
  "[data-cursor]",
  "[data-pixel-frame]",
].join(", ");
const DISABLED_SELECTOR = '[disabled], [aria-disabled="true"]';
const VOID_TAGS = new Set([
  "INPUT",
  "TEXTAREA",
  "SELECT",
  "IMG",
  "SVG",
  "VIDEO",
  "CANVAS",
  "BR",
  "HR",
]);

const BASE_RETICLE_SIZE = 20;
const FRAME_PADDING_PX = 5;
const LERP_FACTOR = 0.24;
const FRAME_MORPH_LERP = 0.3;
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
  lockTarget: HTMLElement | null;
} {
  if (!(target instanceof Element)) {
    return { morph: "idle", label: "", lockTarget: null };
  }

  const candidate = target.closest<HTMLElement>(INTERACTIVE_TARGET_SELECTOR);
  const lockTarget =
    candidate && !candidate.matches(DISABLED_SELECTOR) ? candidate : null;

  const explicitEl = target.closest<HTMLElement>("[data-cursor]");
  const rawLabel = explicitEl?.dataset.cursor ?? "";
  if (VALID_LABELS.has(rawLabel)) {
    const label = rawLabel as CursorLabel;
    return { morph: LABEL_TO_MORPH[label], label, lockTarget };
  }

  if (lockTarget) {
    return { morph: "action", label: "", lockTarget };
  }

  return { morph: "idle", label: "", lockTarget: null };
}

function createTargetFrameElement(): HTMLSpanElement {
  const frame = document.createElement("span");
  frame.setAttribute("aria-hidden", "true");
  frame.className = "rpg-cursor-target-frame";
  frame.dataset.morph = "action";
  frame.dataset.visible = "false";

  const corners = ["tl", "tr", "bl", "br"] as const;
  for (const pos of corners) {
    const corner = document.createElement("span");
    corner.className = `rpg-cursor-corner rpg-cursor-corner--${pos}`;
    frame.appendChild(corner);
  }

  return frame;
}

function canAttachFrameDirectly(target: HTMLElement): {
  attachable: boolean;
  innerInset: boolean;
  needsRelativeHost: boolean;
} {
  if (VOID_TAGS.has(target.tagName)) {
    return { attachable: false, innerInset: false, needsRelativeHost: false };
  }

  const style = window.getComputedStyle(target);
  if (style.display === "inline") {
    return { attachable: false, innerInset: false, needsRelativeHost: false };
  }

  const clipped =
    style.overflowX === "hidden" ||
    style.overflowX === "clip" ||
    style.overflowY === "hidden" ||
    style.overflowY === "clip";

  return {
    attachable: true,
    innerInset: clipped,
    needsRelativeHost: style.position === "static",
  };
}

/**
 * Retro pixel-art targeting reticle that attaches a corner-only Pixel Frame
 * directly into the hovered interactive target's coordinate space (eliminating
 * compositor scroll/transform lag), while keeping smooth morph handoff,
 * contextual micro-labels (`INSPECT`, `OPEN`, `WARP`, `TALK`), and 8-node trail.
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

    const targetFrameEl = createTargetFrameElement();
    let activeTarget: HTMLElement | null = null;
    let hostedTarget: HTMLElement | null = null;
    let addedRelativeHost = false;
    let isTargetAttached = false;
    let resizeObserver: ResizeObserver | null = null;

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

    const detachTargetFrame = () => {
      targetFrameEl.dataset.visible = "false";
      targetFrameEl.removeAttribute("data-inset");
      targetFrameEl.style.removeProperty("transform-origin");
      if (targetFrameEl.parentNode) {
        targetFrameEl.parentNode.removeChild(targetFrameEl);
      }
      if (hostedTarget && addedRelativeHost) {
        hostedTarget.removeAttribute("data-rpg-frame-host");
      }
      hostedTarget = null;
      addedRelativeHost = false;
      isTargetAttached = false;
    };

    const unobserveTarget = () => {
      if (resizeObserver && activeTarget) {
        resizeObserver.unobserve(activeTarget);
      }
      activeTarget = null;
      detachTargetFrame();
    };

    const resetVisuals = () => {
      unobserveTarget();
      root.style.opacity = "0";
      root.style.transform = "translate3d(-100px, -100px, 0)";
      reticle.style.opacity = "1";
      reticle.dataset.state = "idle";
      reticle.dataset.morph = "idle";
      reticle.dataset.locked = "false";
      reticle.style.width = `${BASE_RETICLE_SIZE}px`;
      reticle.style.height = `${BASE_RETICLE_SIZE}px`;
      badge.style.opacity = "0";
      badge.style.transform = "translate3d(14px, 14px, 0)";
      badge.textContent = "";
      resetTrail();
    };

    if (!isActive) {
      resetVisuals();
      return;
    }

    let pointerX = -100;
    let pointerY = -100;
    let currentX = -100;
    let currentY = -100;
    let currentW = BASE_RETICLE_SIZE;
    let currentH = BASE_RETICLE_SIZE;
    let goalX = -100;
    let goalY = -100;
    let goalW = BASE_RETICLE_SIZE;
    let goalH = BASE_RETICLE_SIZE;
    let prevPointerX = -100;
    let prevPointerY = -100;
    let trailEnergy = 0;
    let lastTime = 0;
    let morphLocked = false;
    let dirtyEpoch = 1;
    let lastReadEpoch = 0;
    let writtenX = Number.NaN;
    let writtenY = Number.NaN;
    let writtenW = Number.NaN;
    let writtenH = Number.NaN;
    let writtenBadgeX = Number.NaN;
    let writtenBadgeY = Number.NaN;
    let hasMoved = false;
    let rafId = 0;
    let activeLabel: CursorLabel | "" = "";
    let activeMorph: CursorMorphState = "idle";

    const writeCursorGeometry = () => {
      if (
        Number.isNaN(writtenX) ||
        Number.isNaN(writtenY) ||
        Math.abs(currentX - writtenX) > 0.005 ||
        Math.abs(currentY - writtenY) > 0.005
      ) {
        writtenX = currentX;
        writtenY = currentY;
        root.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      }

      if (Number.isNaN(writtenW) || Math.abs(currentW - writtenW) > 0.005) {
        writtenW = currentW;
        reticle.style.width = `${currentW.toFixed(2)}px`;
      }

      if (Number.isNaN(writtenH) || Math.abs(currentH - writtenH) > 0.005) {
        writtenH = currentH;
        reticle.style.height = `${currentH.toFixed(2)}px`;
      }

      if (activeLabel) {
        const badgeOffsetX = pointerX - currentX + 14;
        const badgeOffsetY = pointerY - currentY + 14;
        if (
          Number.isNaN(writtenBadgeX) ||
          Number.isNaN(writtenBadgeY) ||
          Math.abs(badgeOffsetX - writtenBadgeX) > 0.005 ||
          Math.abs(badgeOffsetY - writtenBadgeY) > 0.005
        ) {
          writtenBadgeX = badgeOffsetX;
          writtenBadgeY = badgeOffsetY;
          badge.style.transform = `translate3d(${badgeOffsetX.toFixed(2)}px, ${badgeOffsetY.toFixed(2)}px, 0)`;
        }
      }
    };

    const syncTargetRect = () => {
      if (!activeTarget || !activeTarget.isConnected) {
        unobserveTarget();
        morphLocked = false;
        reticle.dataset.locked = "false";
        reticle.style.opacity = "1";
        goalX = pointerX;
        goalY = pointerY;
        goalW = BASE_RETICLE_SIZE;
        goalH = BASE_RETICLE_SIZE;
        lastReadEpoch = dirtyEpoch;
        return;
      }

      if (lastReadEpoch === dirtyEpoch) {
        return;
      }

      const rect = activeTarget.getBoundingClientRect();
      lastReadEpoch = dirtyEpoch;
      const outOfViewport =
        rect.width <= 0 ||
        rect.height <= 0 ||
        rect.bottom < 0 ||
        rect.top > window.innerHeight ||
        rect.right < 0 ||
        rect.left > window.innerWidth;

      if (outOfViewport) {
        unobserveTarget();
        morphLocked = false;
        reticle.dataset.locked = "false";
        reticle.style.opacity = "1";
        goalX = pointerX;
        goalY = pointerY;
        goalW = BASE_RETICLE_SIZE;
        goalH = BASE_RETICLE_SIZE;
      } else {
        reticle.dataset.locked = "true";
        goalX = rect.left + rect.width * 0.5;
        goalY = rect.top + rect.height * 0.5;
        goalW = rect.width + FRAME_PADDING_PX * 2;
        goalH = rect.height + FRAME_PADDING_PX * 2;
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

      // Read target geometry only when needed (fallback or active handoff morph)
      if (activeTarget) {
        if (!isTargetAttached && lastReadEpoch !== dirtyEpoch) {
          syncTargetRect();
        }
        if (!isTargetAttached) {
          dirtyEpoch++;
        }
      } else {
        morphLocked = false;
        reticle.dataset.locked = "false";
        reticle.style.opacity = "1";
        goalX = pointerX;
        goalY = pointerY;
        goalW = BASE_RETICLE_SIZE;
        goalH = BASE_RETICLE_SIZE;
      }

      const dx = goalX - currentX;
      const dy = goalY - currentY;
      const dw = goalW - currentW;
      const dh = goalH - currentH;

      let posSettled: boolean;
      let sizeSettled: boolean;

      if (activeTarget && isTargetAttached) {
        // Attached frame moves natively with target on the GPU compositor;
        // keep root synced to pointer for badge & exit handoff without reticle overlap.
        currentX = pointerX;
        currentY = pointerY;
        currentW = goalW;
        currentH = goalH;
        posSettled = true;
        sizeSettled = true;
        if (reticle.style.opacity !== "0") {
          reticle.style.opacity = "0";
        }
      } else if (activeTarget && morphLocked) {
        currentX = goalX;
        currentY = goalY;
        currentW = goalW;
        currentH = goalH;
        posSettled = true;
        sizeSettled = true;
      } else {
        posSettled =
          Math.abs(dx) < STOP_EPSILON && Math.abs(dy) < STOP_EPSILON;
        sizeSettled =
          Math.abs(dw) < STOP_EPSILON && Math.abs(dh) < STOP_EPSILON;

        const activeLerpFactor = activeTarget ? FRAME_MORPH_LERP : LERP_FACTOR;
        const stepLerp = 1 - Math.pow(1 - activeLerpFactor, frameScale);

        if (posSettled) {
          currentX = goalX;
          currentY = goalY;
        } else {
          currentX += dx * stepLerp;
          currentY += dy * stepLerp;
        }

        if (sizeSettled) {
          currentW = goalW;
          currentH = goalH;
        } else {
          currentW += dw * stepLerp;
          currentH += dh * stepLerp;
        }

        if (activeTarget && posSettled && sizeSettled) {
          morphLocked = true;
        }
      }

      writeCursorGeometry();

      trailEnergy *= Math.exp(-8.5 * dt);
      if (trailEnergy < 0.005) {
        trailEnergy = 0;
      }

      let prevX = pointerX;
      let prevY = pointerY;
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

      // Stop RAF once non-attached tracking & trail settle (target-attached frame needs 0 RAF)
      if (
        (activeTarget === null || isTargetAttached) &&
        posSettled &&
        sizeSettled &&
        !anyTrailVisible &&
        trailEnergy === 0
      ) {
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

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        if (activeTarget && !isTargetAttached) {
          dirtyEpoch++;
          scheduleRaf();
        }
      });
    }

    const applyState = (
      nextMorph: CursorMorphState,
      nextLabel: CursorLabel | "",
      nextTarget: HTMLElement | null,
    ) => {
      if (nextTarget !== activeTarget) {
        const prevTarget = activeTarget;
        if (resizeObserver && prevTarget) {
          resizeObserver.unobserve(prevTarget);
        }

        // Capture exiting target rect so exit morph shrinks smoothly from the element
        if (prevTarget && prevTarget.isConnected && isTargetAttached && !nextTarget) {
          const exitRect = prevTarget.getBoundingClientRect();
          if (exitRect.width > 0 && exitRect.height > 0) {
            currentX = exitRect.left + exitRect.width * 0.5;
            currentY = exitRect.top + exitRect.height * 0.5;
            currentW = exitRect.width + FRAME_PADDING_PX * 2;
            currentH = exitRect.height + FRAME_PADDING_PX * 2;
          }
        }

        detachTargetFrame();
        activeTarget = nextTarget;
        morphLocked = false;
        dirtyEpoch++;

        if (activeTarget) {
          const hostInfo = canAttachFrameDirectly(activeTarget);
          if (hostInfo.attachable) {
            isTargetAttached = true;
            hostedTarget = activeTarget;
            addedRelativeHost = hostInfo.needsRelativeHost;
            if (addedRelativeHost) {
              activeTarget.setAttribute("data-rpg-frame-host", "true");
            }
            if (hostInfo.innerInset) {
              targetFrameEl.dataset.inset = "inner";
            } else {
              targetFrameEl.removeAttribute("data-inset");
            }

            // Compute cursor-local transform-origin so brackets expand from pointer entry point
            const targetRect = activeTarget.getBoundingClientRect();
            const insetPad = hostInfo.innerInset ? -2 : FRAME_PADDING_PX;
            const frameW = Math.max(1, targetRect.width + insetPad * 2);
            const frameH = Math.max(1, targetRect.height + insetPad * 2);
            const originX = Math.min(
              100,
              Math.max(
                0,
                ((pointerX - (targetRect.left - insetPad)) / frameW) * 100,
              ),
            );
            const originY = Math.min(
              100,
              Math.max(
                0,
                ((pointerY - (targetRect.top - insetPad)) / frameH) * 100,
              ),
            );
            targetFrameEl.style.transformOrigin = `${originX.toFixed(1)}% ${originY.toFixed(1)}%`;
            targetFrameEl.dataset.morph = nextMorph;
            activeTarget.appendChild(targetFrameEl);
            // Force style sync so scale(0.05) -> scale(1) plays from cursor-local origin
            void targetFrameEl.offsetWidth;
            targetFrameEl.dataset.visible = "true";
            reticle.style.opacity = "0";
          } else {
            isTargetAttached = false;
            reticle.style.opacity = "1";
            if (resizeObserver) {
              resizeObserver.observe(activeTarget);
            }
          }
        } else {
          reticle.style.opacity = "1";
        }
      }

      if (nextMorph !== activeMorph) {
        activeMorph = nextMorph;
        reticle.dataset.morph = nextMorph;
        targetFrameEl.dataset.morph = nextMorph;
      }

      if (nextLabel === activeLabel) return;
      activeLabel = nextLabel;
      if (nextLabel) {
        reticle.dataset.state = "active";
        badge.textContent = nextLabel;
        badge.style.opacity = "1";
        writtenBadgeX = Number.NaN;
        writtenBadgeY = Number.NaN;
      } else {
        reticle.dataset.state = "idle";
        badge.style.opacity = "0";
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") {
        return;
      }

      pointerX = event.clientX;
      pointerY = event.clientY;

      if (!hasMoved) {
        hasMoved = true;
        currentX = pointerX;
        currentY = pointerY;
        goalX = pointerX;
        goalY = pointerY;
        prevPointerX = pointerX;
        prevPointerY = pointerY;
        for (let i = 0; i < TRAIL_COUNT; i++) {
          trailX[i] = pointerX;
          trailY[i] = pointerY;
        }
        root.style.opacity = "1";
        writtenX = currentX;
        writtenY = currentY;
        root.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      } else {
        if (root.style.opacity !== "1") {
          root.style.opacity = "1";
        }
        const moveDist = Math.hypot(
          pointerX - prevPointerX,
          pointerY - prevPointerY,
        );
        prevPointerX = pointerX;
        prevPointerY = pointerY;
        trailEnergy = Math.min(1, trailEnergy + Math.min(0.65, moveDist / 28));
      }

      const { morph, label, lockTarget } = resolveCursorState(event.target);
      applyState(morph, label, lockTarget);

      scheduleRaf();
    };

    const applyLockedVisualsImmediate = () => {
      syncTargetRect();
      if (!activeTarget) return;
      currentX = goalX;
      currentY = goalY;
      currentW = goalW;
      currentH = goalH;
      writeCursorGeometry();
    };

    const handleScrollMovement = () => {
      if (!activeTarget || isTargetAttached) return;
      morphLocked = true;
      dirtyEpoch++;
      applyLockedVisualsImmediate();
      scheduleRaf();
    };

    const onExternalTransform = (source?: HTMLElement) => {
      if (!activeTarget || isTargetAttached) return;
      if (source && source !== activeTarget && !source.contains(activeTarget)) {
        return;
      }
      dirtyEpoch++;
      if (morphLocked) {
        applyLockedVisualsImmediate();
      } else {
        scheduleRaf();
      }
    };

    const onWindowScroll = () => {
      handleScrollMovement();
    };

    const onNestedScrollCapture = (event: Event) => {
      if (
        event.target !== document &&
        event.target !== document.documentElement
      ) {
        handleScrollMovement();
      }
    };

    const onViewportChange = () => {
      if (activeTarget && !isTargetAttached) {
        dirtyEpoch++;
        scheduleRaf();
      }
    };

    const onPointerLeave = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
      trailEnergy = 0;
      morphLocked = false;
      dirtyEpoch++;
      lastReadEpoch = 0;
      writtenX = Number.NaN;
      writtenY = Number.NaN;
      writtenW = Number.NaN;
      writtenH = Number.NaN;
      writtenBadgeX = Number.NaN;
      writtenBadgeY = Number.NaN;
      hasMoved = false;
      activeLabel = "";
      activeMorph = "idle";
      resetVisuals();
    };

    const unsubscribeTransform = subscribeRpgTargetTransform(
      onExternalTransform,
    );
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onWindowScroll, { passive: true });
    document.addEventListener("scroll", onNestedScrollCapture, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", onViewportChange, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      unsubscribeTransform();
      resizeObserver?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onWindowScroll);
      document.removeEventListener("scroll", onNestedScrollCapture, {
        capture: true,
      });
      window.removeEventListener("resize", onViewportChange);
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
        {/* Idle / exit-morph reticle & fallback frame */}
        <div
          ref={reticleRef}
          data-state="idle"
          data-morph="idle"
          data-locked="false"
          className="rpg-cursor-reticle"
        >
          <span className="rpg-cursor-corner rpg-cursor-corner--tl" />
          <span className="rpg-cursor-corner rpg-cursor-corner--tr" />
          <span className="rpg-cursor-corner rpg-cursor-corner--bl" />
          <span className="rpg-cursor-corner rpg-cursor-corner--br" />
          <span className="rpg-cursor-crosshair" />
        </div>

        {/* Contextual micro-label positioned near the pointer */}
        <span
          ref={badgeRef}
          style={{
            opacity: 0,
            transform: "translate3d(14px, 14px, 0)",
          }}
          className="absolute top-0 left-0 inline-block whitespace-nowrap rounded-xs border border-pixel-yellow bg-midnight-navy/95 px-1.5 py-0.5 font-label text-[10px] font-bold tracking-wider text-pixel-yellow rpg-shadow transition-opacity duration-120"
        />
      </div>
    </>
  );
}
