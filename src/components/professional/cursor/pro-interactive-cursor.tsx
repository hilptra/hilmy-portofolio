"use client";

import { useEffect, useId, useRef } from "react";
import {
  useFinePointer,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";

type CursorMode = "default" | "pointer" | "view" | "open" | "drag";

const TRAIL_COUNT = 8;
const TEXT_EXIT_DEBOUNCE_MS = 55;
const SELECTABLE_TEXT_SELECTOR =
  "h1, h2, h3, h4, h5, h6, p, li, dd, dt, blockquote, figcaption, code, pre";
const INTERACTIVE_OR_CONTROL_SELECTOR =
  "a[href], button, [role='button'], [data-cursor], input, textarea, select, [contenteditable='true']";

const MODE_LABELS: Record<Exclude<CursorMode, "default" | "pointer">, string> = {
  view: "VIEW",
  open: "OPEN",
  drag: "DRAG",
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function resolveCursorContext(target: EventTarget | null): {
  mode: CursorMode;
  customLabel: string | null;
  suppressReason: "none" | "native-control" | "text";
} {
  if (!(target instanceof Element)) {
    return { mode: "default", customLabel: null, suppressReason: "none" };
  }

  if (
    document.querySelector("dialog[open]") ||
    target.closest("input, textarea, select, [contenteditable='true'], :disabled")
  ) {
    return {
      mode: "default",
      customLabel: null,
      suppressReason: "native-control",
    };
  }

  const tagged = target.closest<HTMLElement>("[data-cursor]");
  if (tagged) {
    const raw = tagged.dataset.cursor;
    if (raw === "view" || raw === "open" || raw === "drag") {
      const customLabel = tagged.dataset.cursorLabel?.trim() || null;
      return { mode: raw, customLabel, suppressReason: "none" };
    }
  }

  if (target.closest("a[href], button:not(:disabled), [role='button']")) {
    return { mode: "pointer", customLabel: null, suppressReason: "none" };
  }

  // Defer to native I-beam over readable/selectable copy when outside interactive controls
  if (
    target.closest(SELECTABLE_TEXT_SELECTOR) &&
    !target.closest("[aria-hidden='true']")
  ) {
    return { mode: "default", customLabel: null, suppressReason: "text" };
  }

  return { mode: "default", customLabel: null, suppressReason: "none" };
}

/**
 * Interactive Editorial Cursor for Professional Mode (`/professional`):
 * 1. Trailing precision dot + smooth lerped secondary follower
 * 2. Fixed 8-node kinematic trail (zero per-frame allocations)
 * 3. Context-aware morphing & micro-label via `data-cursor="view" | "open" | "drag"`
 * 4. `mix-blend-mode: difference` contrast + crisp solid badge legibility fallback
 * 5. Velocity-reactive SVG gooey elongation with damped spring recovery
 */
export function ProInteractiveCursor() {
  const motionDisabled = useProMotionDisabled();
  const isFinePointer = useFinePointer();

  const rawFilterId = useId();
  const gooFilterId = `pro-cursor-goo-${rawFilterId.replace(/:/g, "")}`;

  const overlayRef = useRef<HTMLDivElement>(null);
  const primaryDotRef = useRef<HTMLSpanElement>(null);
  const liquidWakeRef = useRef<HTMLSpanElement>(null);
  const followerRingRef = useRef<HTMLDivElement>(null);
  const labelPillRef = useRef<HTMLSpanElement>(null);
  const trailRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const enabled = isFinePointer && !motionDisabled;

  useEffect(() => {
    const shell = document.querySelector<HTMLElement>(".pro-shell");
    if (!enabled || !shell) {
      shell?.removeAttribute("data-pro-cursor");
      return;
    }

    let disposed = false;
    let rafId = 0;
    let restoreTimerId = 0;
    let active = false;
    let suppressed = false;
    let suppressKind: "none" | "native-control" | "text" = "none";
    let selecting = false;
    let snappedOnce = false;
    let lastTime = 0;

    let targetX = -100;
    let targetY = -100;
    let primaryX = -100;
    let primaryY = -100;
    let followerX = -100;
    let followerY = -100;
    let prevTargetX = -100;
    let prevTargetY = -100;
    let lastMoveTime = 0;

    let rawVelX = 0;
    let rawVelY = 0;
    let smoothVelX = 0;
    let smoothVelY = 0;
    let angle = 0;

    // Damped spring state for gooey stretch recovery
    let stretch = 0;
    let stretchVel = 0;

    // Smoothed morph states (zero CSS layout thrashing)
    let ringScale = 1;
    let dotScale = 1;
    let labelOpacity = 0;
    let ringAlpha = 0.78;
    let visualPresence = 0;
    let trailStrength = 0;

    let currentMode: CursorMode = "default";
    let currentLabelText = "";

    const trailX = new Float32Array(TRAIL_COUNT).fill(-100);
    const trailY = new Float32Array(TRAIL_COUNT).fill(-100);

    const clearRestoreTimer = () => {
      if (restoreTimerId !== 0) {
        window.clearTimeout(restoreTimerId);
        restoreTimerId = 0;
      }
    };

    const setNodeWillChange = (el: HTMLElement | null, value: string) => {
      if (el && el.style.willChange !== value) {
        el.style.willChange = value;
      }
    };

    const releaseAllWillChange = () => {
      setNodeWillChange(primaryDotRef.current, "");
      setNodeWillChange(liquidWakeRef.current, "");
      setNodeWillChange(followerRingRef.current, "");
      setNodeWillChange(labelPillRef.current, "");
      for (let i = 0; i < TRAIL_COUNT; i++) {
        setNodeWillChange(trailRefs.current[i] ?? null, "");
      }
    };

    const setCursorVisualVisibility = (visible: boolean) => {
      const overlay = overlayRef.current;
      if (overlay) {
        const nextVisibility = visible ? "visible" : "hidden";
        if (overlay.style.visibility !== nextVisibility) {
          overlay.style.visibility = nextVisibility;
        }
      }
      if (!visible) {
        visualPresence = 0;
        if (primaryDotRef.current) primaryDotRef.current.style.opacity = "0";
        if (liquidWakeRef.current) liquidWakeRef.current.style.opacity = "0";
        if (followerRingRef.current) {
          followerRingRef.current.style.opacity = "0";
        }
        if (labelPillRef.current) labelPillRef.current.style.opacity = "0";
        for (let i = 0; i < TRAIL_COUNT; i++) {
          const node = trailRefs.current[i];
          if (node) node.style.opacity = "0";
        }
        releaseAllWillChange();
      }
    };

    const syncNativeAttribute = () => {
      if (!active || document.hidden) {
        shell.removeAttribute("data-pro-cursor");
        return;
      }
      if (selecting) {
        shell.setAttribute("data-pro-cursor", "selecting");
        return;
      }
      if (suppressed) {
        shell.removeAttribute("data-pro-cursor");
        return;
      }
      shell.setAttribute("data-pro-cursor", "active");
    };

    const snapPositionsToPointer = (x: number, y: number) => {
      targetX = x;
      targetY = y;
      primaryX = x;
      primaryY = y;
      followerX = x;
      followerY = y;
      prevTargetX = x;
      prevTargetY = y;
      rawVelX = 0;
      rawVelY = 0;
      smoothVelX = 0;
      smoothVelY = 0;
      stretch = 0;
      stretchVel = 0;
      trailStrength = 0;
      trailX.fill(x);
      trailY.fill(y);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
      releaseAllWillChange();
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed || document.hidden) {
        lastTime = 0;
        return;
      }

      const dt =
        lastTime > 0
          ? Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000))
          : 1 / 60;
      lastTime = now;

      if (!active || suppressed || selecting) {
        setCursorVisualVisibility(false);
        return;
      }

      setCursorVisualVisibility(true);
      visualPresence = lerp(visualPresence, 1, 1 - Math.exp(-22 * dt));

      // Decay velocity quickly after pointer stops
      if (now - lastMoveTime > 36) {
        const stopDecay = Math.exp(-16 * dt);
        rawVelX *= stopDecay;
        rawVelY *= stopDecay;
      }

      const posPrimaryRate = 1 - Math.exp(-36 * dt);
      const posFollowerRate = 1 - Math.exp(-10.5 * dt);
      const velRate = 1 - Math.exp(-14 * dt);

      primaryX = lerp(primaryX, targetX, posPrimaryRate);
      primaryY = lerp(primaryY, targetY, posPrimaryRate);
      followerX = lerp(followerX, targetX, posFollowerRate);
      followerY = lerp(followerY, targetY, posFollowerRate);

      smoothVelX = lerp(smoothVelX, rawVelX, velRate);
      smoothVelY = lerp(smoothVelY, rawVelY, velRate);

      const speed = Math.hypot(smoothVelX, smoothVelY);
      if (speed > 28) {
        angle = Math.atan2(smoothVelY, smoothVelX);
      }

      // Damped harmonic spring drives gooey elongation during fast sweeps and snaps smoothly on rest
      const targetStretch = Math.min(0.72, Math.max(0, (speed - 90) / 1350));
      const springForce = (targetStretch - stretch) * 190;
      const dampingForce = -stretchVel * 16;
      stretchVel += (springForce + dampingForce) * dt;
      stretch = Math.max(-0.14, Math.min(0.78, stretch + stretchVel * dt));
      const safeStretch = Math.max(0, stretch);

      // Context target scale & visibility
      const targetRingScale =
        currentMode === "view"
          ? 1.62
          : currentMode === "drag"
            ? 1.5
            : currentMode === "open"
              ? 1.32
              : currentMode === "pointer"
                ? 1.18
                : 1;

      const targetDotScale =
        currentMode === "view"
          ? 0.65
          : currentMode === "open" || currentMode === "drag"
            ? 0.72
            : currentMode === "pointer"
              ? 0.85
              : 1;

      const targetRingAlpha =
        currentMode === "view"
          ? 0.92
          : currentMode === "open" || currentMode === "drag"
            ? 0.88
            : currentMode === "pointer"
              ? 0.86
              : 0.75;

      const hasBadge =
        currentMode === "view" ||
        currentMode === "open" ||
        currentMode === "drag";
      const targetLabelAlpha = hasBadge ? 1 : 0;

      const morphRate = 1 - Math.exp(-15 * dt);
      ringScale = lerp(ringScale, targetRingScale, morphRate);
      dotScale = lerp(dotScale, targetDotScale, morphRate);
      ringAlpha = lerp(ringAlpha, targetRingAlpha, morphRate);
      labelOpacity = lerp(labelOpacity, targetLabelAlpha, morphRate);

      const targetTrail = Math.min(1, Math.max(0, (speed - 45) / 850));
      trailStrength = lerp(
        trailStrength,
        targetTrail,
        1 - Math.exp((targetTrail > trailStrength ? -18 : -8) * dt),
      );

      // Apply transforms to primary precision dot & gooey trailing satellite
      if (primaryDotRef.current) {
        const sx = dotScale * (1 + safeStretch * 0.95);
        const sy = dotScale * Math.max(0.58, 1 - safeStretch * 0.28);
        setNodeWillChange(primaryDotRef.current, "transform");
        primaryDotRef.current.style.opacity = visualPresence.toFixed(3);
        primaryDotRef.current.style.transform = `translate3d(${primaryX.toFixed(2)}px, ${primaryY.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(3)}rad) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      }

      if (liquidWakeRef.current) {
        if (safeStretch > 0.03) {
          const dirX = speed > 1 ? smoothVelX / speed : Math.cos(angle);
          const dirY = speed > 1 ? smoothVelY / speed : Math.sin(angle);
          const wakeOffset = safeStretch * 11;
          const wx = primaryX - dirX * wakeOffset;
          const wy = primaryY - dirY * wakeOffset;
          const wakeScale = dotScale * (0.45 + safeStretch * 0.75);
          setNodeWillChange(liquidWakeRef.current, "transform");
          liquidWakeRef.current.style.opacity = visualPresence.toFixed(3);
          liquidWakeRef.current.style.transform = `translate3d(${wx.toFixed(2)}px, ${wy.toFixed(2)}px, 0) translate(-50%, -50%) scale(${wakeScale.toFixed(3)})`;
        } else {
          liquidWakeRef.current.style.opacity = "0";
          setNodeWillChange(liquidWakeRef.current, "");
        }
      }

      // Apply transform to secondary follower ring (with subtle fluid velocity stretch)
      if (followerRingRef.current) {
        const ringStretch = safeStretch * 0.22;
        const rx = ringScale * (1 + ringStretch);
        const ry = ringScale * (1 - ringStretch * 0.45);
        setNodeWillChange(followerRingRef.current, "transform");
        followerRingRef.current.style.opacity = (
          ringAlpha * visualPresence
        ).toFixed(3);
        followerRingRef.current.style.transform = `translate3d(${followerX.toFixed(2)}px, ${followerY.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(3)}rad) scale(${rx.toFixed(3)}, ${ry.toFixed(3)})`;
      }

      // Crisp context micro-pill docked cleanly above/beside rim so portrait reveal center stays unobstructed
      if (labelPillRef.current) {
        if (labelOpacity > 0.005) {
          const offsetX = currentMode === "view" ? 28 : 0;
          const offsetY = currentMode === "view" ? -32 : -34;
          const pillScale = 0.88 + labelOpacity * 0.12;
          setNodeWillChange(labelPillRef.current, "transform");
          labelPillRef.current.style.opacity = (
            labelOpacity * visualPresence
          ).toFixed(3);
          labelPillRef.current.style.transform = `translate3d(${(followerX + offsetX).toFixed(2)}px, ${(followerY + offsetY).toFixed(2)}px, 0) translate(-50%, -50%) scale(${pillScale.toFixed(3)})`;
        } else {
          labelPillRef.current.style.opacity = "0";
          setNodeWillChange(labelPillRef.current, "");
        }
      }

      // Update fixed 8-node kinematic trail
      const leadFollow = 1 - Math.exp(-29 * dt);
      const chainFollow = 1 - Math.exp(-24 * dt);
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const px = i === 0 ? primaryX : trailX[i - 1];
        const py = i === 0 ? primaryY : trailY[i - 1];
        const rate = i === 0 ? leadFollow : chainFollow;
        trailX[i] = lerp(trailX[i], px, rate);
        trailY[i] = lerp(trailY[i], py, rate);

        const node = trailRefs.current[i];
        if (!node) continue;

        const tRatio = 1 - i / TRAIL_COUNT;
        const alpha = trailStrength * tRatio * 0.52 * visualPresence;
        if (alpha <= 0.01) {
          node.style.opacity = "0";
          setNodeWillChange(node, "");
          continue;
        }
        const scale = 0.35 + tRatio * 0.65;
        setNodeWillChange(node, "transform");
        node.style.opacity = alpha.toFixed(3);
        node.style.transform = `translate3d(${trailX[i].toFixed(2)}px, ${trailY[i].toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      }

      const deltaFollower =
        Math.abs(followerX - targetX) + Math.abs(followerY - targetY);
      const deltaPrimary =
        Math.abs(primaryX - targetX) + Math.abs(primaryY - targetY);
      const deltaMorph =
        Math.abs(ringScale - targetRingScale) +
        Math.abs(labelOpacity - targetLabelAlpha);

      const stillMoving =
        speed > 1.2 ||
        visualPresence < 0.99 ||
        Math.abs(stretch) > 0.004 ||
        Math.abs(stretchVel) > 0.015 ||
        trailStrength > 0.01 ||
        deltaFollower > 0.15 ||
        deltaPrimary > 0.15 ||
        deltaMorph > 0.01;

      if (stillMoving) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        lastTime = 0;
        releaseAllWillChange();
      }
    };

    const ensureLoop = () => {
      if (disposed || rafId !== 0 || document.hidden) return;
      setNodeWillChange(primaryDotRef.current, "transform");
      setNodeWillChange(followerRingRef.current, "transform");
      rafId = window.requestAnimationFrame(tick);
    };

    const applyUnsuppressedState = (x?: number, y?: number) => {
      clearRestoreTimer();
      const wasSuppressed = suppressed || selecting;
      suppressed = false;
      suppressKind = "none";
      syncNativeAttribute();
      if (wasSuppressed && x !== undefined && y !== undefined) {
        snapPositionsToPointer(x, y);
        visualPresence = 0.15;
      }
      ensureLoop();
    };

    const updateContextFromTarget = (
      target: EventTarget | null,
      clientX?: number,
      clientY?: number,
    ) => {
      if (selecting) {
        clearRestoreTimer();
        syncNativeAttribute();
        setCursorVisualVisibility(false);
        return;
      }

      const { mode, customLabel, suppressReason } = resolveCursorContext(target);

      if (mode !== currentMode) {
        currentMode = mode;
      }

      if (mode === "view" || mode === "open" || mode === "drag") {
        const nextLabel = customLabel || MODE_LABELS[mode];
        if (nextLabel !== currentLabelText && labelPillRef.current) {
          currentLabelText = nextLabel;
          labelPillRef.current.textContent = nextLabel;
        }
      }

      if (suppressReason !== "none") {
        clearRestoreTimer();
        suppressed = true;
        suppressKind = suppressReason;
        syncNativeAttribute();
        setCursorVisualVisibility(false);
        return;
      }

      // Immediate restoration on explicit interactive targets (`a`, `button`, `[data-cursor]`)
      if (mode !== "default") {
        applyUnsuppressedState(clientX, clientY);
        return;
      }

      // Debounce transition back from text I-beam -> default cursor across small line/block gaps
      if (suppressed && suppressKind === "text") {
        if (restoreTimerId === 0) {
          restoreTimerId = window.setTimeout(() => {
            restoreTimerId = 0;
            if (disposed || selecting) return;
            applyUnsuppressedState(targetX, targetY);
          }, TEXT_EXIT_DEBOUNCE_MS);
        }
        return;
      }

      applyUnsuppressedState(clientX, clientY);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        clearRestoreTimer();
        active = false;
        selecting = false;
        syncNativeAttribute();
        setCursorVisualVisibility(false);
        stopLoop();
        return;
      }

      if (document.hidden) return;

      const x = event.clientX;
      const y = event.clientY;
      const now = performance.now();

      if (!active || !snappedOnce) {
        snappedOnce = true;
        snapPositionsToPointer(x, y);
        visualPresence = 1;
      } else {
        const dt = Math.max(0.008, (now - lastMoveTime) / 1000);
        rawVelX = Math.max(-2800, Math.min(2800, (x - prevTargetX) / dt));
        rawVelY = Math.max(-2800, Math.min(2800, (y - prevTargetY) / dt));
        prevTargetX = x;
        prevTargetY = y;
        targetX = x;
        targetY = y;
      }

      // Reconcile dragged selection state if pointerup occurred outside window
      if (selecting && (event.buttons & 1) === 0) {
        selecting = false;
      }

      active = true;
      lastMoveTime = now;
      updateContextFromTarget(event.target, x, y);
      if (!suppressed && !selecting) {
        ensureLoop();
      }
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !active) return;
      updateContextFromTarget(event.target, event.clientX, event.clientY);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      const el = event.target instanceof Element ? event.target : null;
      const onInteractive = Boolean(
        el?.closest(INTERACTIVE_OR_CONTROL_SELECTOR),
      );
      if (!onInteractive) {
        clearRestoreTimer();
        selecting = true;
        syncNativeAttribute();
        setCursorVisualVisibility(false);
      }
    };

    const handleSelectStart = (event: Event) => {
      const el = event.target instanceof Element ? event.target : null;
      if (el?.closest("[data-cursor]")) return;
      clearRestoreTimer();
      selecting = true;
      syncNativeAttribute();
      setCursorVisualVisibility(false);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!selecting) return;
      selecting = false;
      updateContextFromTarget(event.target, event.clientX, event.clientY);
    };

    const handlePointerLeaveWindow = () => {
      clearRestoreTimer();
      active = false;
      selecting = false;
      suppressed = false;
      suppressKind = "none";
      snappedOnce = false;
      rawVelX = 0;
      rawVelY = 0;
      syncNativeAttribute();
      setCursorVisualVisibility(false);
      stopLoop();
    };

    const handleDialogOrScrollCheck = () => {
      if (document.querySelector("dialog[open]")) {
        clearRestoreTimer();
        suppressed = true;
        suppressKind = "native-control";
        syncNativeAttribute();
        setCursorVisualVisibility(false);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearRestoreTimer();
        active = false;
        selecting = false;
        snappedOnce = false;
        syncNativeAttribute();
        setCursorVisualVisibility(false);
        stopLoop();
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerover", handlePointerOver, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointercancel", handlePointerUp, { passive: true });
    document.addEventListener("selectstart", handleSelectStart, {
      passive: true,
    });
    window.addEventListener("click", handleDialogOrScrollCheck, {
      passive: true,
    });
    document.documentElement.addEventListener(
      "mouseleave",
      handlePointerLeaveWindow,
      { passive: true },
    );
    window.addEventListener("blur", handlePointerLeaveWindow, {
      passive: true,
    });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      disposed = true;
      clearRestoreTimer();
      stopLoop();
      shell.removeAttribute("data-pro-cursor");
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerover", handlePointerOver);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.removeEventListener("selectstart", handleSelectStart);
      window.removeEventListener("click", handleDialogOrScrollCheck);
      document.documentElement.removeEventListener(
        "mouseleave",
        handlePointerLeaveWindow,
      );
      window.removeEventListener("blur", handlePointerLeaveWindow);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden select-none"
      style={{ visibility: "hidden" }}
    >
      {/* Lightweight SVG Gooey Threshold Filter (isolated from crisp ring & text label) */}
      <svg
        aria-hidden="true"
        focusable="false"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter id={gooFilterId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Blend Mode Difference Layer: Precision Core, Liquid Gooey Wake & Kinematic Trail */}
      <div className="absolute inset-0 mix-blend-difference">
        <div
          className="absolute inset-0"
          style={{ filter: `url(#${gooFilterId})` }}
        >
          <span
            ref={primaryDotRef}
            className="absolute top-0 left-0 h-2.5 w-2.5 rounded-full bg-[var(--pro-ivory)] opacity-0"
          />
          <span
            ref={liquidWakeRef}
            className="absolute top-0 left-0 h-2 w-2 rounded-full bg-[var(--pro-ivory)] opacity-0"
          />
        </div>

        {Array.from({ length: TRAIL_COUNT }, (_, idx) => (
          <span
            key={idx}
            ref={(el) => {
              trailRefs.current[idx] = el;
            }}
            className="absolute top-0 left-0 h-1.5 w-1.5 rounded-full bg-[var(--pro-ivory)] opacity-0"
          />
        ))}

        {/* Crisp Secondary Follower Ring (difference blend for automatic light/dark contrast) */}
        <div
          ref={followerRingRef}
          className="absolute top-0 left-0 h-9 w-9 rounded-full border-[1.5px] border-[var(--pro-ivory)] opacity-0"
        />
      </div>

      {/* High-Contrast Context Badge (outside difference blend so monospace micro-label stays legible) */}
      <span
        ref={labelPillRef}
        className="absolute top-0 left-0 border border-[var(--pro-lime)]/80 bg-[var(--pro-near-black)]/92 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--pro-ivory)] opacity-0 shadow-sm"
      />
    </div>
  );
}
