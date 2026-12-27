"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { useProMotionDisabled } from "@/components/professional/motion/pro-motion";
import { useDocumentVisible } from "@/lib/motion/global-motion";

export interface PointerNormTarget {
  x: number;
  y: number;
  active: boolean;
}

interface ProAtmosphereCanvasProps {
  pointerRef: MutableRefObject<PointerNormTarget>;
}

interface ParticleSeed {
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  tone: 0 | 1 | 2;
  phase: number;
  pxParallax: number;
  pyParallax: number;
}

const PARTICLE_COUNT = 26;
const WAVE_LINE_COUNT = 5;
const WAVE_SEGMENTS = 28;
const WAVE_POINTS_PER_LINE = WAVE_SEGMENTS + 1;
const WAVE_TOTAL_POINTS = WAVE_LINE_COUNT * WAVE_POINTS_PER_LINE;
const MAX_DPR = 1.25;
// Bounds backing GPU store/fill on ultra-wide HiDPI displays (e.g. 1920x1080 @ 2x)
// while preserving crisp 1.25x subpixel detail on mobile, tablet, and laptop viewports.
const MAX_BACKING_PIXELS = 2_400_000;
const TAU = Math.PI * 2;

const WAVE_IVORY_STROKE = "rgba(245, 240, 232, 0.045)";
const WAVE_LIME_STROKE = "rgba(213, 243, 106, 0.055)";

// Exact hex equivalents of Warm Ivory (245,240,232), Signal Orange (255,98,62), Acid Lime (213,243,106)
const PARTICLE_COLORS = ["#F5F0E8", "#FF623E", "#D5F36A"] as const;

const WAVE_ENVELOPE = new Float64Array(WAVE_POINTS_PER_LINE);
for (let s = 0; s <= WAVE_SEGMENTS; s++) {
  WAVE_ENVELOPE[s] = Math.sin((s / WAVE_SEGMENTS) * Math.PI);
}

const WAVE_RATIOS = [1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6] as const;
const WAVE_AMPS = [14, 18, 22, 26, 30] as const;
const WAVE_AMP2S = [14 * 0.45, 18 * 0.45, 22 * 0.45, 26 * 0.45, 30 * 0.45] as const;
const WAVE_FREQS = [0.0032, 0.0037, 0.0042, 0.0047, 0.0052] as const;
const WAVE_SPEEDS = [0.28, 0.32, 0.36, 0.4, 0.44] as const;
const WAVE_OFFSETS = [0, 1.15, 2.3, 3.45, 4.6] as const;
const IVORY_LINE_INDICES = [0, 1, 3, 4] as const;

function createParticleSeeds(): ParticleSeed[] {
  const seeds: ParticleSeed[] = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Deterministic distribution avoids hydration mismatch and keeps scatter balanced
    const h1 = ((i * 73 + 19) % 97) / 97;
    const h2 = ((i * 41 + 53) % 89) / 89;
    const h3 = ((i * 29 + 11) % 37) / 37;
    const angle = h3 * TAU;
    const speed = 0.008 + (i % 4) * 0.003;

    seeds.push({
      nx: h1,
      ny: h2,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed * 0.65 - 0.003,
      radius: 0.9 + (i % 3) * 0.55,
      baseAlpha: 0.14 + (i % 4) * 0.045,
      tone: (i % 5 === 0 ? 1 : i % 7 === 0 ? 2 : 0) as 0 | 1 | 2,
      phase: h1 * TAU,
      pxParallax: 6 + (i % 3) * 4,
      pyParallax: 5 + (i % 3) * 3,
    });
  }
  // Group once by tone so per-frame rendering switches fillStyle <= 3 times with zero string allocations
  seeds.sort((a, b) => a.tone - b.tone);
  return seeds;
}

function buildGlowSprite(rgbaCore: string): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const off = document.createElement("canvas");
  off.width = 128;
  off.height = 128;
  const gCtx = off.getContext("2d");
  if (!gCtx) return null;

  const grad = gCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, rgbaCore);
  grad.addColorStop(0.45, rgbaCore.replace(/[\d.]+\)$/, "0.06)"));
  grad.addColorStop(1, "rgba(17, 19, 24, 0)");
  gCtx.fillStyle = grad;
  gCtx.fillRect(0, 0, 128, 128);
  return off;
}

/**
 * Isolated native Canvas 2D atmospheric backdrop for Professional Hero.
 * - Allocates particles, glow sprites, and width-dependent wave trig tables once per mount/resize.
 * - Separates lifecycle setup from visibility/viewport/motion gating so scroll & tab switches
 *   never recreate observers, sprites, or backing buffers.
 * - Pauses RAF completely when offscreen, tab-hidden, or in static Motion Off / reduced motion mode.
 */
export function ProAtmosphereCanvas({ pointerRef }: ProAtmosphereCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<ParticleSeed[] | null>(null);

  const motionDisabled = useProMotionDisabled();
  const docVisible = useDocumentVisible();

  const motionDisabledRef = useRef(motionDisabled);
  const docVisibleRef = useRef(docVisible);
  const inViewRef = useRef(true);
  const syncPlaybackRef = useRef<(() => void) | null>(null);

  // Effect 1: Single persistent Canvas 2D setup, glow sprites, ResizeObserver & IntersectionObserver
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d", { alpha: true });
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    if (!particlesRef.current) {
      particlesRef.current = createParticleSeeds();
    }
    const particles = particlesRef.current;

    const orangeGlow = buildGlowSprite("rgba(255, 98, 62, 0.20)");
    const limeGlow = buildGlowSprite("rgba(213, 243, 106, 0.14)");

    // Width-invariant wave geometry & trig LUTs (recomputed only when width changes)
    const waveX = new Float64Array(WAVE_POINTS_PER_LINE);
    const waveSin1 = new Float64Array(WAVE_TOTAL_POINTS);
    const waveCos1 = new Float64Array(WAVE_TOTAL_POINTS);
    const waveSin2 = new Float64Array(WAVE_TOTAL_POINTS);
    const waveCos2 = new Float64Array(WAVE_TOTAL_POINTS);
    const waveBaseY = new Float64Array(WAVE_LINE_COUNT);

    let width = 0;
    let height = 0;
    let currentDpr = 0;
    let rafId = 0;
    let lastTime = 0;
    let simTime = 0;
    let smoothPx = 0;
    let smoothPy = 0;
    let staticDirty = true;

    const rebuildWidthTables = (nextW: number) => {
      for (let s = 0; s <= WAVE_SEGMENTS; s++) {
        waveX[s] = (s / WAVE_SEGMENTS) * nextW;
      }
      for (let lineIdx = 0; lineIdx < WAVE_LINE_COUNT; lineIdx++) {
        const freq = WAVE_FREQS[lineIdx];
        const freq2 = freq * 0.65;
        const base = lineIdx * WAVE_POINTS_PER_LINE;
        for (let s = 0; s <= WAVE_SEGMENTS; s++) {
          const x = waveX[s];
          const k1 = x * freq;
          const k2 = x * freq2;
          const offset = base + s;
          waveSin1[offset] = Math.sin(k1);
          waveCos1[offset] = Math.cos(k1);
          waveSin2[offset] = Math.sin(k2);
          waveCos2[offset] = Math.cos(k2);
        }
      }
    };

    const rebuildHeightTables = (nextH: number) => {
      for (let lineIdx = 0; lineIdx < WAVE_LINE_COUNT; lineIdx++) {
        waveBaseY[lineIdx] = nextH * (0.18 + WAVE_RATIOS[lineIdx] * 0.64);
      }
    };

    const strokeWaveLine = (
      targetCtx: CanvasRenderingContext2D,
      lineIdx: number,
      pointerAmp: number,
    ) => {
      const baseY = waveBaseY[lineIdx];
      const amp = WAVE_AMPS[lineIdx];
      const amp2 = WAVE_AMP2S[lineIdx];
      const phase = simTime * WAVE_SPEEDS[lineIdx] + WAVE_OFFSETS[lineIdx];
      const sinP = Math.sin(phase);
      const cosP = Math.cos(phase);
      const phase2 = phase * 0.7;
      const sinP2 = Math.sin(phase2);
      const cosP2 = Math.cos(phase2);
      const base = lineIdx * WAVE_POINTS_PER_LINE;

      for (let s = 0; s <= WAVE_SEGMENTS; s++) {
        const offset = base + s;
        const wave1 = waveSin1[offset] * cosP + waveCos1[offset] * sinP;
        const wave2 = waveCos2[offset] * cosP2 + waveSin2[offset] * sinP2;
        const y = baseY + wave1 * amp + wave2 * amp2 + WAVE_ENVELOPE[s] * pointerAmp;

        if (s === 0) targetCtx.moveTo(waveX[0], y);
        else targetCtx.lineTo(waveX[s], y);
      }
    };

    const drawFrame = (dt: number, staticMode: boolean) => {
      if (!ctx || width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      if (!staticMode) {
        simTime += dt;
        const target = pointerRef.current;
        const tx = target.active ? target.x : 0;
        const ty = target.active ? target.y : 0;
        const ease = 1 - Math.exp(-4.2 * dt);
        smoothPx += (tx - smoothPx) * ease;
        smoothPy += (ty - smoothPy) * ease;
      } else {
        smoothPx = 0;
        smoothPy = 0;
      }

      // 1. Pre-rendered ambient light fields (reactive to pointer when active)
      const baseGlowSize = (width > height ? width : height) * 0.72;
      if (orangeGlow) {
        const ox = width * 0.72 + smoothPx * width * 0.08;
        const oy = height * 0.4 + smoothPy * height * 0.08;
        ctx.drawImage(
          orangeGlow,
          ox - baseGlowSize * 0.5,
          oy - baseGlowSize * 0.5,
          baseGlowSize,
          baseGlowSize,
        );
      }
      if (limeGlow) {
        const lx = width * 0.26 - smoothPx * width * 0.05;
        const ly = height * 0.68 - smoothPy * height * 0.05;
        const limeSize = baseGlowSize * 0.85;
        ctx.drawImage(
          limeGlow,
          lx - limeSize * 0.5,
          ly - limeSize * 0.5,
          limeSize,
          limeSize,
        );
      }

      // 2. Subtle topographic contour lines (batched ivory lines -> 2 strokes instead of 5)
      const pointerAmp = smoothPy * 16;
      ctx.lineWidth = 1;
      ctx.strokeStyle = WAVE_IVORY_STROKE;
      ctx.beginPath();
      for (let idx = 0; idx < IVORY_LINE_INDICES.length; idx++) {
        strokeWaveLine(ctx, IVORY_LINE_INDICES[idx], pointerAmp);
      }
      ctx.stroke();

      ctx.strokeStyle = WAVE_LIME_STROKE;
      ctx.beginPath();
      strokeWaveLine(ctx, 2, pointerAmp);
      ctx.stroke();

      // 3. Drifting atmospheric particles (<= 3 static fillStyle switches + numeric globalAlpha)
      let activeTone = -1;
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        if (!staticMode) {
          pt.nx += pt.vx * dt;
          pt.ny += pt.vy * dt;
          if (pt.nx < -0.02) pt.nx = 1.02;
          else if (pt.nx > 1.02) pt.nx = -0.02;
          if (pt.ny < -0.02) pt.ny = 1.02;
          else if (pt.ny > 1.02) pt.ny = -0.02;
        }

        if (pt.tone !== activeTone) {
          activeTone = pt.tone;
          ctx.fillStyle = PARTICLE_COLORS[activeTone];
        }

        const px = pt.nx * width + smoothPx * pt.pxParallax;
        const py = pt.ny * height + smoothPy * pt.pyParallax;
        const shimmer = staticMode
          ? 1
          : 0.7 + 0.3 * Math.sin(simTime * 1.1 + pt.phase);

        ctx.globalAlpha = pt.baseAlpha * shimmer;
        ctx.beginPath();
        ctx.arc(px, py, pt.radius, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    };

    const tick = (now: number) => {
      if (
        motionDisabledRef.current ||
        !inViewRef.current ||
        !docVisibleRef.current
      ) {
        rafId = 0;
        lastTime = 0;
        return;
      }
      const dt =
        lastTime > 0 ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;
      drawFrame(dt, false);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncPlayback = () => {
      const canAnimate =
        !motionDisabledRef.current &&
        inViewRef.current &&
        docVisibleRef.current;

      if (canAnimate) {
        staticDirty = true;
        if (rafId === 0 && width > 0 && height > 0) {
          lastTime = 0;
          rafId = window.requestAnimationFrame(tick);
        }
        return;
      }

      stopLoop();
      // Only paint a single static frame when Motion Off / reduced motion is active while visible;
      // when offscreen or hidden, avoid wasted offscreen rasterization.
      if (
        motionDisabledRef.current &&
        inViewRef.current &&
        docVisibleRef.current &&
        staticDirty &&
        width > 0 &&
        height > 0
      ) {
        drawFrame(0, true);
        staticDirty = false;
      }
    };

    syncPlaybackRef.current = syncPlayback;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      const rawDpr = window.devicePixelRatio || 1;
      const areaBudgetDpr = Math.max(
        1,
        Math.sqrt(MAX_BACKING_PIXELS / (nextW * nextH)),
      );
      const nextDpr = Math.min(rawDpr, MAX_DPR, areaBudgetDpr);

      const widthChanged = nextW !== width;
      const heightChanged = nextH !== height;
      const dprChanged = Math.abs(nextDpr - currentDpr) > 0.001;

      if (!widthChanged && !heightChanged && !dprChanged) return;

      if (widthChanged) {
        width = nextW;
        rebuildWidthTables(width);
      }
      if (heightChanged) {
        height = nextH;
        rebuildHeightTables(height);
      }
      currentDpr = nextDpr;

      canvas.width = Math.round(width * currentDpr);
      canvas.height = Math.round(height * currentDpr);
      ctx?.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);
      staticDirty = true;

      if (inViewRef.current && docVisibleRef.current) {
        drawFrame(0, motionDisabledRef.current);
        if (motionDisabledRef.current) {
          staticDirty = false;
        }
      }
    };

    resizeCanvas();
    syncPlayback();

    let ro: ResizeObserver | null = null;
    let usingWindowResize = false;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(resizeCanvas);
      ro.observe(container);
    } else {
      usingWindowResize = true;
      window.addEventListener("resize", resizeCanvas, { passive: true });
    }

    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          const latest = entries[entries.length - 1];
          if (!latest) return;
          if (inViewRef.current === latest.isIntersecting) return;
          inViewRef.current = latest.isIntersecting;
          syncPlayback();
        },
        { threshold: 0.01 },
      );
      io.observe(container);
    }

    return () => {
      syncPlaybackRef.current = null;
      stopLoop();
      io?.disconnect();
      ro?.disconnect();
      if (usingWindowResize) {
        window.removeEventListener("resize", resizeCanvas);
      }
      if (orangeGlow) {
        orangeGlow.width = 0;
        orangeGlow.height = 0;
      }
      if (limeGlow) {
        limeGlow.width = 0;
        limeGlow.height = 0;
      }
      canvas.width = 0;
      canvas.height = 0;
    };
  }, [pointerRef]);

  // Effect 2: Sync RAF / static state when Motion Off, reduced motion, or tab visibility changes
  useEffect(() => {
    motionDisabledRef.current = motionDisabled;
    docVisibleRef.current = docVisible;
    syncPlaybackRef.current?.();
  }, [docVisible, motionDisabled]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(circle at 74% 38%, rgba(255, 98, 62, 0.10) 0%, transparent 50%), radial-gradient(circle at 24% 72%, rgba(213, 243, 106, 0.06) 0%, transparent 46%)",
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
