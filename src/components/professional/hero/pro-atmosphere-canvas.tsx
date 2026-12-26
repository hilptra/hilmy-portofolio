"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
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
}

const PARTICLE_COUNT = 26;
const WAVE_LINE_COUNT = 5;
const WAVE_SEGMENTS = 28;
const MAX_DPR = 1.5;

function createParticleSeeds(): ParticleSeed[] {
  const seeds: ParticleSeed[] = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Deterministic distribution avoids hydration mismatch and keeps scatter balanced
    const h1 = ((i * 73 + 19) % 97) / 97;
    const h2 = ((i * 41 + 53) % 89) / 89;
    const h3 = ((i * 29 + 11) % 37) / 37;
    const angle = h3 * Math.PI * 2;
    const speed = 0.008 + (i % 4) * 0.003;

    seeds.push({
      nx: h1,
      ny: h2,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed * 0.65 - 0.003,
      radius: 0.9 + (i % 3) * 0.55,
      baseAlpha: 0.14 + (i % 4) * 0.045,
      tone: (i % 5 === 0 ? 1 : i % 7 === 0 ? 2 : 0) as 0 | 1 | 2,
      phase: h1 * Math.PI * 2,
    });
  }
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

const PARTICLE_RGB = [
  "245, 240, 232", // Warm Ivory
  "255, 98, 62", // Signal Orange
  "213, 243, 106", // Acid Lime
] as const;

/**
 * Isolated native Canvas 2D atmospheric backdrop for Professional Hero.
 * - Pre-allocates particles & offscreen radial glow sprites once (zero per-frame allocations).
 * - Gated by `IntersectionObserver`, `useDocumentVisible()`, and `useProMotionDisabled()`.
 * - Caps DPR at 1.5 and falls back gracefully to static CSS gradients if Canvas 2D is unavailable
 *   or Motion Off / reduced motion is active.
 */
export function ProAtmosphereCanvas({ pointerRef }: ProAtmosphereCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<ParticleSeed[] | null>(null);
  const motionDisabled = useProMotionDisabled();
  const docVisible = useDocumentVisible();
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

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

    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTime = 0;
    let simTime = 0;
    let smoothPx = 0;
    let smoothPy = 0;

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
      const baseGlowSize = Math.max(width, height) * 0.72;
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

      // 2. Subtle topographic contour lines
      ctx.lineWidth = 1;
      for (let lineIdx = 0; lineIdx < WAVE_LINE_COUNT; lineIdx++) {
        const ratio = (lineIdx + 1) / (WAVE_LINE_COUNT + 1);
        const baseY = height * (0.18 + ratio * 0.64);
        const amp = 14 + lineIdx * 4;
        const freq = 0.0032 + lineIdx * 0.0005;
        const phase = simTime * (0.28 + lineIdx * 0.04) + lineIdx * 1.15;

        ctx.strokeStyle =
          lineIdx === 2
            ? "rgba(213, 243, 106, 0.055)"
            : "rgba(245, 240, 232, 0.045)";
        ctx.beginPath();

        for (let s = 0; s <= WAVE_SEGMENTS; s++) {
          const x = (s / WAVE_SEGMENTS) * width;
          const pointerInfluence =
            Math.sin((s / WAVE_SEGMENTS) * Math.PI) * smoothPy * 16;
          const y =
            baseY +
            Math.sin(x * freq + phase) * amp +
            Math.cos(x * freq * 0.65 - phase * 0.7) * (amp * 0.45) +
            pointerInfluence;

          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // 3. Drifting atmospheric particles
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

        const px = pt.nx * width + smoothPx * (6 + (i % 3) * 4);
        const py = pt.ny * height + smoothPy * (5 + (i % 3) * 3);
        const shimmer = staticMode
          ? 1
          : 0.7 + 0.3 * Math.sin(simTime * 1.1 + pt.phase);
        const alpha = pt.baseAlpha * shimmer;

        ctx.fillStyle = `rgba(${PARTICLE_RGB[pt.tone]}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, pt.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      if (nextW === width && nextH === height) return;
      width = nextW;
      height = nextH;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(0, motionDisabled);
    };

    resizeCanvas();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(resizeCanvas);
      ro.observe(container);
    } else {
      window.addEventListener("resize", resizeCanvas, { passive: true });
    }

    const shouldAnimate = !motionDisabled && inView && docVisible;

    if (shouldAnimate) {
      const tick = (now: number) => {
        const dt =
          lastTime > 0 ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
        lastTime = now;
        drawFrame(dt, false);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    } else {
      drawFrame(0, true);
    }

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [docVisible, inView, motionDisabled, pointerRef]);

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
