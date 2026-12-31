"use client";

import { useEffect, useMemo, useRef } from "react";
import { useDocumentVisible } from "@/lib/motion/global-motion";
import { useFinePointer } from "@/lib/motion/fine-pointer";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";
import { usePortfolioTheme } from "@/lib/theme/theme-store";

export type PixelSlashMode = "both" | "particles" | "slash";

export interface PixelSlashPalette {
  ribbonHead: string;
  ribbonTail: string;
  ribbonEdge: string;
  particles: readonly string[];
}

export interface PixelSlashCursorProps {
  mode?: PixelSlashMode;
  intensity?: number;
  darkColors?: Partial<PixelSlashPalette>;
  pinkColors?: Partial<PixelSlashPalette>;
  enabled?: boolean;
}

interface RibbonPoint {
  active: boolean;
  x: number;
  y: number;
  age: number;
  maxAge: number;
  width: number;
  alpha: number;
}

interface PixelParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  maxAge: number;
  baseAlpha: number;
  gravity: number;
  damping: number;
  colorIdx: number;
  priority: number;
}

const MAX_RIBBON_POINTS = 16;
const MAX_PARTICLES = 100;
const RIBBON_LIFETIME_SEC = 0.17;
const SPARKLE_STEP_PX = 16;
const MIN_RIBBON_STEP_PX = 3;
const INTERP_THRESHOLD_PX = 28;
const MAX_DPR = 2;

const DEFAULT_DARK_PALETTE: PixelSlashPalette = {
  ribbonHead: "#38D9C5",
  ribbonTail: "#74C0FC",
  ribbonEdge: "#FFE66D",
  particles: ["#38D9C5", "#FFE66D", "#74C0FC", "#FFB84D"],
};

const DEFAULT_PINK_PALETTE: PixelSlashPalette = {
  ribbonHead: "#F783AC",
  ribbonTail: "#FF8FB8",
  ribbonEdge: "#FFF4DC",
  particles: ["#F783AC", "#FFE66D", "#FFF4DC", "#FF9EC4"],
};

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [contenteditable="true"], [data-cursor]';
const TEXT_SELECTOR =
  "p, li, h1, h2, h3, h4, h5, h6, blockquote, code, pre, td, th, label";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function resolvePalette(
  base: PixelSlashPalette,
  override?: Partial<PixelSlashPalette>,
): PixelSlashPalette {
  if (!override) return base;
  return {
    ribbonHead: override.ribbonHead ?? base.ribbonHead,
    ribbonTail: override.ribbonTail ?? base.ribbonTail,
    ribbonEdge: override.ribbonEdge ?? base.ribbonEdge,
    particles:
      override.particles && override.particles.length > 0
        ? override.particles
        : base.particles,
  };
}

function getContextIntensityFactor(target: EventTarget | null): number {
  if (!(target instanceof Element)) return 1;
  if (target.closest(INTERACTIVE_SELECTOR)) return 0.55;
  if (target.closest(TEXT_SELECTOR)) return 0.45;
  return 1;
}

function createRibbonPool(): RibbonPoint[] {
  return Array.from({ length: MAX_RIBBON_POINTS }, () => ({
    active: false,
    x: 0,
    y: 0,
    age: 0,
    maxAge: RIBBON_LIFETIME_SEC,
    width: 1,
    alpha: 0,
  }));
}

function createParticlePool(): PixelParticle[] {
  return Array.from({ length: MAX_PARTICLES }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 2,
    age: 0,
    maxAge: 0.4,
    baseAlpha: 0.8,
    gravity: 110,
    damping: 2.5,
    colorIdx: 0,
    priority: 0,
  }));
}

/**
 * Global Canvas pixel-slash ribbon trail + particle sparkles & click burst.
 * - Complements `RpgInteractiveCursor` (`z-53`, strictly below trail `z-54` & reticle `z-55`).
 * - Purely `pointer-events: none`, zero React state per frame, pre-allocated pools,
 *   and on-demand RAF that stops automatically when all trails/particles settle.
 */
export function PixelSlashCursor({
  mode = "both",
  intensity = 1,
  darkColors,
  pinkColors,
  enabled = true,
}: PixelSlashCursorProps) {
  const finePointer = useFinePointer();
  const motionDisabled = useRpgMotionDisabled();
  const documentVisible = useDocumentVisible();
  const theme = usePortfolioTheme();

  const isActive = enabled && finePointer && !motionDisabled && documentVisible;
  const clampedIntensity = clamp(intensity, 0, 2);

  const activePalette = useMemo(
    () =>
      theme === "pink"
        ? resolvePalette(DEFAULT_PINK_PALETTE, pinkColors)
        : resolvePalette(DEFAULT_DARK_PALETTE, darkColors),
    [theme, darkColors, pinkColors],
  );

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const configRef = useRef({
    mode,
    intensity: clampedIntensity,
    palette: activePalette,
  });

  useEffect(() => {
    configRef.current = {
      mode,
      intensity: clampedIntensity,
      palette: activePalette,
    };
  }, [mode, clampedIntensity, activePalette]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isActive) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const ribbonPool = createRibbonPool();
    const particlePool = createParticlePool();

    // Ordered indices into ribbonPool (oldest -> newest) without allocating per frame
    const ribbonOrder = new Int16Array(MAX_RIBBON_POINTS);
    let ribbonCount = 0;

    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;
    let rafId = 0;
    let lastFrameTime = 0;

    let hasPointer = false;
    let prevX = 0;
    let prevY = 0;
    let lastMoveTime = 0;
    let lastSpawnX = 0;
    let lastSpawnY = 0;
    let contextFactor = 1;

    const syncCanvasSize = () => {
      viewportW = window.innerWidth;
      viewportH = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.max(1, Math.floor(viewportW * dpr));
      canvas.height = Math.max(1, Math.floor(viewportH * dpr));
      canvas.style.width = `${viewportW}px`;
      canvas.style.height = `${viewportH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };

    const clearAll = () => {
      ribbonCount = 0;
      for (let i = 0; i < MAX_RIBBON_POINTS; i++) {
        ribbonPool[i].active = false;
      }
      for (let i = 0; i < MAX_PARTICLES; i++) {
        particlePool[i].active = false;
      }
      ctx.clearRect(0, 0, viewportW, viewportH);
    };

    const pushRibbonPoint = (
      x: number,
      y: number,
      width: number,
      alpha: number,
    ) => {
      let slotIndex = -1;
      if (ribbonCount < MAX_RIBBON_POINTS) {
        for (let i = 0; i < MAX_RIBBON_POINTS; i++) {
          if (!ribbonPool[i].active) {
            slotIndex = i;
            break;
          }
        }
        if (slotIndex !== -1) {
          ribbonOrder[ribbonCount] = slotIndex;
          ribbonCount++;
        }
      } else {
        // Recycle oldest slot
        slotIndex = ribbonOrder[0];
        for (let i = 1; i < MAX_RIBBON_POINTS; i++) {
          ribbonOrder[i - 1] = ribbonOrder[i];
        }
        ribbonOrder[MAX_RIBBON_POINTS - 1] = slotIndex;
      }

      if (slotIndex === -1) return;
      const pt = ribbonPool[slotIndex];
      pt.active = true;
      pt.x = x;
      pt.y = y;
      pt.age = 0;
      pt.maxAge = RIBBON_LIFETIME_SEC;
      pt.width = width;
      pt.alpha = alpha;
    };

    const acquireParticleSlot = (priority: number): PixelParticle | null => {
      for (let i = 0; i < MAX_PARTICLES; i++) {
        if (!particlePool[i].active) {
          return particlePool[i];
        }
      }

      // Pool full: evict lowest priority, or oldest among same/lower priority
      let evictIdx = -1;
      let highestAgeRatio = -1;
      let lowestPriority = priority + 1;

      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = particlePool[i];
        const ageRatio = p.age / p.maxAge;
        if (
          p.priority < lowestPriority ||
          (p.priority === lowestPriority && ageRatio > highestAgeRatio)
        ) {
          lowestPriority = p.priority;
          highestAgeRatio = ageRatio;
          evictIdx = i;
        }
      }

      return evictIdx >= 0 ? particlePool[evictIdx] : null;
    };

    const spawnParticle = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      size: number,
      maxAge: number,
      baseAlpha: number,
      gravity: number,
      damping: number,
      priority: number,
    ) => {
      const slot = acquireParticleSlot(priority);
      if (!slot) return;
      const colorCount = configRef.current.palette.particles.length;
      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.vx = vx;
      slot.vy = vy;
      slot.size = size;
      slot.age = 0;
      slot.maxAge = maxAge;
      slot.baseAlpha = baseAlpha;
      slot.gravity = gravity;
      slot.damping = damping;
      slot.colorIdx = Math.floor(Math.random() * colorCount);
      slot.priority = priority;
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt =
        lastFrameTime > 0
          ? Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000))
          : 1 / 60;
      lastFrameTime = now;

      ctx.clearRect(0, 0, viewportW, viewportH);

      const { mode: curMode, palette } = configRef.current;

      // 1. Update & render Ribbon Slash Trail
      if (ribbonCount > 0) {
        let writeIdx = 0;
        for (let i = 0; i < ribbonCount; i++) {
          const slot = ribbonOrder[i];
          const pt = ribbonPool[slot];
          pt.age += dt;
          if (pt.age >= pt.maxAge) {
            pt.active = false;
          } else {
            ribbonOrder[writeIdx] = slot;
            writeIdx++;
          }
        }
        ribbonCount = writeIdx;

        if (
          ribbonCount >= 2 &&
          (curMode === "both" || curMode === "slash")
        ) {
          ctx.lineCap = "square";
          ctx.lineJoin = "miter";

          for (let i = 1; i < ribbonCount; i++) {
            const p0 = ribbonPool[ribbonOrder[i - 1]];
            const p1 = ribbonPool[ribbonOrder[i]];
            const progress = i / (ribbonCount - 1);
            const lifeFade = Math.max(0, 1 - p1.age / p1.maxAge);
            const taper = Math.pow(progress, 1.35);
            const segAlpha = p1.alpha * lifeFade * (0.32 + 0.68 * progress);
            const segWidth = Math.max(1.2, p1.width * taper);

            if (segAlpha <= 0.015) continue;

            ctx.globalAlpha = Math.min(0.95, segAlpha * 0.92);
            ctx.strokeStyle =
              progress > 0.4 ? palette.ribbonHead : palette.ribbonTail;
            ctx.lineWidth = segWidth;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();

            // Crisp inner core highlight scaled proportionally to ribbon body
            if (progress > 0.35 && segWidth >= 2.5) {
              const coreWidth = clamp(segWidth * 0.28, 1.5, 3);
              ctx.globalAlpha = Math.min(0.88, segAlpha * 0.74);
              ctx.strokeStyle = palette.ribbonEdge;
              ctx.lineWidth = coreWidth;
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.stroke();
            }
          }
        }
      }

      // 2. Update & render Pixel Particles
      let activeParticles = 0;
      const showParticles = curMode === "both" || curMode === "particles";
      const colors = palette.particles;

      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = particlePool[i];
        if (!p.active) continue;

        p.age += dt;
        if (p.age >= p.maxAge) {
          p.active = false;
          continue;
        }

        const drag = Math.exp(-p.damping * dt);
        p.vx *= drag;
        p.vy = p.vy * drag + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        activeParticles++;

        if (!showParticles) continue;

        const lifeRatio = 1 - p.age / p.maxAge;
        const alpha = p.baseAlpha * lifeRatio * lifeRatio;
        if (alpha <= 0.015) continue;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = colors[p.colorIdx % colors.length];
        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
      }

      ctx.globalAlpha = 1;

      if (ribbonCount === 0 && activeParticles === 0) {
        lastFrameTime = 0;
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
      if (event.pointerType && event.pointerType !== "mouse") return;

      const x = event.clientX;
      const y = event.clientY;
      const now = event.timeStamp || performance.now();
      const { mode: curMode, intensity: curIntensity } = configRef.current;

      if (!hasPointer) {
        hasPointer = true;
        prevX = x;
        prevY = y;
        lastSpawnX = x;
        lastSpawnY = y;
        lastMoveTime = now;
        contextFactor = getContextIntensityFactor(event.target);
        return;
      }

      const dx = x - prevX;
      const dy = y - prevY;
      const dist = Math.hypot(dx, dy);
      if (dist < MIN_RIBBON_STEP_PX) return;

      contextFactor = getContextIntensityFactor(event.target);
      const dtMove = Math.max(0.004, Math.min(0.1, (now - lastMoveTime) / 1000));
      const speedPx = dist / dtMove;
      const speedNorm = clamp(speedPx / 1250, 0, 1);

      if (
        curIntensity > 0 &&
        (curMode === "both" || curMode === "slash")
      ) {
        const width =
          (2.4 + speedNorm * 8.4) * curIntensity * contextFactor;
        const alpha =
          (0.48 + speedNorm * 0.44) *
          Math.min(1.25, curIntensity) *
          contextFactor;

        if (dist > INTERP_THRESHOLD_PX) {
          pushRibbonPoint(
            (prevX + x) * 0.5,
            (prevY + y) * 0.5,
            width * 0.85,
            alpha * 0.85,
          );
        }
        pushRibbonPoint(x, y, width, alpha);
      }

      if (
        curIntensity > 0 &&
        (curMode === "both" || curMode === "particles")
      ) {
        const spawnDist = Math.hypot(x - lastSpawnX, y - lastSpawnY);
        if (spawnDist >= SPARKLE_STEP_PX) {
          lastSpawnX = x;
          lastSpawnY = y;
          const count = speedNorm > 0.55 ? 2 : 1;
          for (let i = 0; i < count; i++) {
            const jitterX = (Math.random() - 0.5) * 8;
            const jitterY = (Math.random() - 0.5) * 8;
            const vx = dx * 1.4 + (Math.random() - 0.5) * 34;
            const vy = dy * 1.4 + (Math.random() - 0.5) * 34 - 12;
            const size = 2 + Math.floor(Math.random() * 3);
            const baseAlpha =
              (0.52 + speedNorm * 0.36) *
              Math.min(1.2, curIntensity) *
              contextFactor;
            spawnParticle(
              x + jitterX,
              y + jitterY,
              vx,
              vy,
              size,
              0.28 + Math.random() * 0.18,
              baseAlpha,
              95,
              2.8,
              0,
            );
          }
        }
      }

      prevX = x;
      prevY = y;
      lastMoveTime = now;
      scheduleRaf();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      const { mode: curMode, intensity: curIntensity } = configRef.current;
      if (
        curIntensity <= 0 ||
        (curMode !== "both" && curMode !== "particles")
      ) {
        return;
      }

      const x = event.clientX;
      const y = event.clientY;
      const burstFactor = getContextIntensityFactor(event.target);
      const count = 8 + Math.floor(Math.random() * 5);
      const angleOffset = Math.random() * Math.PI * 2;

      for (let i = 0; i < count; i++) {
        const angle =
          angleOffset +
          (i / count) * Math.PI * 2 +
          (Math.random() - 0.5) * 0.35;
        const speed = (95 + Math.random() * 145) * Math.min(1.3, curIntensity);
        const size = 2 + Math.floor(Math.random() * 3);
        const baseAlpha =
          (0.65 + Math.random() * 0.25) *
          Math.min(1.15, curIntensity) *
          (0.65 + 0.35 * burstFactor);

        spawnParticle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          size,
          0.34 + Math.random() * 0.22,
          baseAlpha,
          150,
          4.4,
          1,
        );
      }

      scheduleRaf();
    };

    const onPointerLeave = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastFrameTime = 0;
      hasPointer = false;
      clearAll();
    };

    syncCanvasSize();
    window.addEventListener("resize", syncCanvasSize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      window.removeEventListener("resize", syncCanvasSize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      clearAll();
    };
  }, [isActive]);

  if (!isActive) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-53 select-none"
    />
  );
}
