"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import {
  createRpgFluidSim,
  DYE_DISSIPATION_RATE,
  type RpgFluidSim,
} from "@/components/rpg/about/rpg-fluid-sim";
import {
  FALLBACK_SDF_SHADER,
  FLUID_COMPOSITE_SHADER,
  VERTEX_SHADER,
} from "@/components/rpg/about/rpg-liquid-shaders";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

interface RpgLiquidBlobProps {
  baseSrc: string;
  pixelSrc: string;
  sizes: string;
  portraitRef: RefObject<HTMLElement | null>;
  /** Linear radius multiplier for sizing the reveal relative to portrait scale (default 1). */
  radiusScale?: number;
}

const MAX_DPR = 2;
const MAX_CONTEXT_RESTORE_ATTEMPTS = 2;
const TOUCH_TAP_SLOP_PX = 8;

interface ActiveTouchTap {
  pointerId: number;
  startX: number;
  startY: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getOptimizedImageUrl(
  src: string,
  sizes: string,
  targetPixelWidth: number,
): string {
  const { props } = getImageProps({
    src,
    alt: "",
    fill: true,
    sizes,
  });

  if (!props.srcSet) return props.src;

  let bestUrl = props.src;
  let bestWidth = Infinity;
  let maxFallbackUrl = props.src;
  let maxFallbackWidth = 0;

  for (const part of props.srcSet.split(",")) {
    const trimmed = part.trim();
    const spaceIdx = trimmed.lastIndexOf(" ");
    if (spaceIdx <= 0) continue;
    const url = trimmed.slice(0, spaceIdx);
    const widthMatch = trimmed.slice(spaceIdx + 1).match(/^(\d+)w$/);
    if (!widthMatch) continue;
    const w = Number.parseInt(widthMatch[1], 10);
    if (w > maxFallbackWidth) {
      maxFallbackWidth = w;
      maxFallbackUrl = url;
    }
    if (w >= targetPixelWidth && w < bestWidth) {
      bestWidth = w;
      bestUrl = url;
    }
  }

  return bestWidth < Infinity ? bestUrl : maxFallbackUrl;
}

function createImageTexture(img: HTMLImageElement): THREE.Texture {
  const tex = new THREE.Texture(img);
  // Keep raw sRGB values since ShaderMaterial outputs directly without colorspace_fragment
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * GPU-based Eulerian Fluid Simulation Liquid Blob reveal for AboutCharacterCard.
 * Uses ping-pong WebGLRenderTargets when HalfFloat FBOs are supported, falling
 * back cleanly to an analytical SDF shader or static base portrait.
 */
export function RpgLiquidBlob({
  baseSrc,
  pixelSrc,
  sizes,
  portraitRef,
  radiusScale = 1,
}: RpgLiquidBlobProps) {
  const motionDisabled = useRpgMotionDisabled();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shaderReady, setShaderReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (motionDisabled || webglFailed) return;
    if (typeof window === "undefined") return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    const interactionEl = portraitRef.current;
    if (!container || !canvas || !interactionEl) return;

    const linearScale = Math.max(0.2, Math.min(1.5, radiusScale));
    const radiusSqScale = linearScale * linearScale;

    let disposed = false;
    let initRafId = 0;
    let rafId = 0;
    let initScheduled = false;
    let initialized = false;
    let texturesLoaded = false;
    let inView = true;
    let contextLost = false;
    let restoreAttempts = 0;

    let renderer: THREE.WebGLRenderer | null = null;
    let fluidSim: RpgFluidSim | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.OrthographicCamera | null = null;
    let geometry: THREE.PlaneGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let baseTexture: THREE.Texture | null = null;
    let pixelTexture: THREE.Texture | null = null;
    let baseImg: HTMLImageElement | null = null;
    let pixelImg: HTMLImageElement | null = null;

    let cachedRect: DOMRect | null = null;

    const uMouse = new THREE.Vector2(0.5, 0.5);
    const uVelocity = new THREE.Vector2(0, 0);
    const uResolution = new THREE.Vector2(208, 208);
    const uImageRes = new THREE.Vector2(1085, 1450);
    const uCoverTransform = new THREE.Vector4(1, 1, 0, 0);
    const uMousePos = new THREE.Vector2(0.5, 0.5);
    const uMoveDir = new THREE.Vector2(0, 1);
    const uWarpParams = new THREE.Vector4(1, 1, 1, 0.14);
    const uWakeParams = new THREE.Vector4(0.5, 0.5, 0.065, 0.35);
    const uBlobParams = new THREE.Vector4(0, 0, 0.1, 0.04);
    const uNoiseShift = new THREE.Vector4(0, 0, 0, 0);
    const uRipple = new THREE.Vector4(0.5, 0.5, 0, 0);

    let targetX = 0.5;
    let targetY = 0.5;
    let prevPointerX = 0.5;
    let prevPointerY = 0.5;
    let prevMoveDirX = 0;
    let prevMoveDirY = 0;
    let hasMoveDir = false;
    let rippleOriginX = 0.5;
    let rippleOriginY = 0.5;
    let rippleProgress = 0;
    let rippleAmp = 0;
    let hasMovedSinceEnter = false;
    let pointerInside = false;

    const triggerRipple = (x: number, y: number, strength: number) => {
      const clamped = Math.max(0, Math.min(1, strength));
      if (clamped <= 0.05) return;
      if (rippleAmp < 0.18 || clamped >= rippleAmp * 0.85) {
        rippleOriginX = x;
        rippleOriginY = y;
        rippleProgress = 0;
      }
      rippleAmp = Math.max(rippleAmp, clamped);
    };
    let stickyReveal = false;
    let activeTouchTap: ActiveTouchTap | null = null;
    let targetActive = 0;
    let simEnergy = 0;
    let pointerActive = 0;
    let velX = 0;
    let velY = 0;
    let rawVelX = 0;
    let rawVelY = 0;
    let trailStrength = 0;
    let simTime = 0;
    let lastTime = 0;
    let lastMoveTime = 0;

    const syncCoverUniforms = () => {
      if (!material) return;
      const canvasAspect = uResolution.x / Math.max(uResolution.y, 1);
      const imageAspect = uImageRes.x / Math.max(uImageRes.y, 1);
      let scaleX = 1;
      let scaleY = 1;
      let offsetX = 0;
      let offsetY = 0;

      // Matches CSS object-cover with object-[50%_60%]
      if (canvasAspect > imageAspect) {
        scaleY = imageAspect / canvasAspect;
        offsetY = (1 - scaleY) * (1 - 0.6);
      } else {
        scaleX = canvasAspect / imageAspect;
        offsetX = (1 - scaleX) * 0.5;
      }

      material.uniforms.uAspect.value = canvasAspect;
      uCoverTransform.set(scaleX, scaleY, offsetX, offsetY);
    };

    const syncFallbackUniforms = () => {
      if (!material || fluidSim) return;
      const aspect = uResolution.x / Math.max(uResolution.y, 1);
      const mousePosX = uMouse.x * aspect;
      const mousePosY = uMouse.y;

      const speed = Math.hypot(uVelocity.x, uVelocity.y);
      const moveDirX = speed > 0.0005 ? uVelocity.x / speed : 0;
      const moveDirY = speed > 0.0005 ? uVelocity.y / speed : 1;

      const stretch = Math.max(0, Math.min(1, trailStrength));
      const tailCompressNeg = 1 / (1 + stretch * 1.55);
      const tailCompressPos = 1 + stretch * 0.16;
      const lateralSqueeze = 1 + stretch * 0.22;
      const sminK = 0.095 * linearScale * Math.max(stretch, 0.08);

      const wakeOffset = 0.08 * linearScale * stretch;
      const wakeCenterX = mousePosX - moveDirX * wakeOffset;
      const wakeCenterY = mousePosY - moveDirY * wakeOffset;
      const wakeBias = (0.042 - 0.018 * stretch) * linearScale;

      const clampedActive = Math.max(0, Math.min(1, pointerActive));
      const activeEase =
        clampedActive * clampedActive * (3 - 2 * clampedActive);
      const baseRadius = (0.158 * activeEase + stretch * 0.024) * linearScale;
      const feather = (0.036 + stretch * 0.012) * linearScale;
      const edge0 = baseRadius - feather;
      const edge1 = baseRadius + feather;
      const rippleAmp = (0.028 + 0.012 * stretch) * linearScale;
      const maxRevealDist = edge1 + (rippleAmp + 0.016 * linearScale) * 1.15;

      uMousePos.set(mousePosX, mousePosY);
      uMoveDir.set(moveDirX, moveDirY);
      uWarpParams.set(tailCompressNeg, tailCompressPos, lateralSqueeze, sminK);
      uWakeParams.set(wakeCenterX, wakeCenterY, wakeBias, maxRevealDist);
      uBlobParams.set(activeEase, edge0, edge1, rippleAmp);
    };

    const renderSingleFrame = () => {
      if (contextLost || !renderer || !scene || !camera || !texturesLoaded) {
        return;
      }
      uNoiseShift.set(
        simTime * 0.2,
        -simTime * 0.16,
        simTime * 0.26,
        simTime * 0.14,
      );
      if (fluidSim && material) {
        material.uniforms.uSimEnergy.value = simEnergy;
      } else {
        syncFallbackUniforms();
      }
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    };

    const disposeWebGLResources = (skipGlDelete: boolean) => {
      fluidSim?.dispose(skipGlDelete);
      fluidSim = null;
      if (!skipGlDelete) {
        baseTexture?.dispose();
        pixelTexture?.dispose();
        geometry?.dispose();
        material?.dispose();
      }
      renderer?.dispose();
      baseTexture = null;
      pixelTexture = null;
      geometry = null;
      material = null;
      scene = null;
      camera = null;
      renderer = null;
    };

    const tick = (now: number) => {
      rafId = 0;
      if (
        disposed ||
        contextLost ||
        !texturesLoaded ||
        !inView ||
        document.hidden ||
        !material
      ) {
        lastTime = 0;
        return;
      }

      const dt =
        lastTime > 0
          ? Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000))
          : 1 / 60;
      lastTime = now;
      simTime += dt;

      if (now - lastMoveTime > 48) {
        const stopDecay = Math.exp(-9 * dt);
        rawVelX *= stopDecay;
        rawVelY *= stopDecay;
      }

      const velFollow = 1 - Math.exp(-11 * dt);
      velX = lerp(velX, rawVelX, velFollow);
      velY = lerp(velY, rawVelY, velFollow);
      uVelocity.set(velX, velY);

      if (rippleAmp > 0.004) {
        rippleProgress += dt * 1.35;
        rippleAmp *= Math.exp(-3.4 * dt);
        if (rippleAmp <= 0.004) {
          rippleAmp = 0;
          rippleProgress = 0;
        }
      }
      uRipple.set(rippleOriginX, rippleOriginY, rippleProgress, rippleAmp);

      if (fluidSim) {
        const aspect = uResolution.x / Math.max(uResolution.y, 1);

        if (stickyReveal) {
          // Maintain full organic pixel reveal while touch toggle is active
          fluidSim.splat(
            targetX,
            targetY,
            Math.cos(simTime * 1.4) * 0.45 * linearScale,
            Math.sin(simTime * 1.7) * 0.45 * linearScale,
            0.35,
            0.0535 * radiusSqScale,
            aspect,
          );
          simEnergy = 1;
        } else if (pointerInside) {
          // Gentle ambient dye presence under resting cursor so reveal stays alive
          const idleMs = now - lastMoveTime;
          if (idleMs > 32) {
            fluidSim.splat(
              targetX,
              targetY,
              0,
              0,
              0.26,
              0.0079 * radiusSqScale,
              aspect,
            );
          }
          simEnergy = 1;
        } else {
          simEnergy *= Math.exp(-DYE_DISSIPATION_RATE * dt);
        }

        fluidSim.step(dt, stickyReveal, pointerInside);
        renderSingleFrame();

        if (pointerInside || stickyReveal || simEnergy > 0.003) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          simEnergy = 0;
          fluidSim.clearAll();
          renderSingleFrame();
          lastTime = 0;
        }
        return;
      }

      // Analytical SDF fallback path
      const posFollow = 1 - Math.exp(-14 * dt);
      uMouse.x = lerp(uMouse.x, targetX, posFollow);
      uMouse.y = lerp(uMouse.y, targetY, posFollow);

      const speed = Math.hypot(velX, velY);
      const targetTrail = Math.min(1, speed * 0.6) * targetActive;
      const trailFollow =
        targetTrail > trailStrength
          ? 1 - Math.exp(-14 * dt)
          : 1 - Math.exp(-4.5 * dt);
      trailStrength = lerp(trailStrength, targetTrail, trailFollow);

      const activeRate = targetActive > pointerActive ? 13 : 4.2;
      pointerActive = lerp(
        pointerActive,
        targetActive,
        1 - Math.exp(-activeRate * dt),
      );

      renderSingleFrame();

      if (targetActive > 0 || pointerActive > 0.003 || trailStrength > 0.003 || rippleAmp > 0.004) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        pointerActive = 0;
        trailStrength = 0;
        rawVelX = 0;
        rawVelY = 0;
        velX = 0;
        velY = 0;
        renderSingleFrame();
        lastTime = 0;
      }
    };

    const startLoop = () => {
      if (
        disposed ||
        contextLost ||
        !texturesLoaded ||
        !inView ||
        document.hidden
      ) {
        return;
      }
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resizeRenderer = () => {
      cachedRect = null;
      if (!renderer || !container) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width <= 0 || height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      uResolution.set(width, height);
      syncCoverUniforms();
      renderSingleFrame();
    };

    const initWebGL = () => {
      if (initialized || disposed || contextLost) return;
      const width = container.clientWidth || 208;
      const height = container.clientHeight || 208;

      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          powerPreference: "high-performance",
        });
      } catch {
        setWebglFailed(true);
        return;
      }

      initialized = true;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      uResolution.set(width, height);

      fluidSim = createRpgFluidSim(renderer);

      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const targetPxWidth = Math.ceil(width * dpr);
      const resolvedBaseUrl = getOptimizedImageUrl(baseSrc, sizes, targetPxWidth);
      const resolvedPixelUrl = getOptimizedImageUrl(
        pixelSrc,
        sizes,
        targetPxWidth,
      );

      let loadedBase: HTMLImageElement | null = null;
      let loadedPixel: HTMLImageElement | null = null;

      const tryFinalizeTextures = () => {
        if (
          disposed ||
          contextLost ||
          !loadedBase ||
          !loadedPixel ||
          !scene ||
          !camera ||
          !renderer
        ) {
          return;
        }

        baseTexture = createImageTexture(loadedBase);
        pixelTexture = createImageTexture(loadedPixel);
        uImageRes.set(
          loadedBase.naturalWidth || 1085,
          loadedBase.naturalHeight || 1450,
        );

        geometry = new THREE.PlaneGeometry(2, 2);

        if (fluidSim) {
          material = new THREE.ShaderMaterial({
            vertexShader: VERTEX_SHADER,
            fragmentShader: FLUID_COMPOSITE_SHADER,
            transparent: true,
            depthWrite: false,
            depthTest: false,
            uniforms: {
              uBaseTexture: { value: baseTexture },
              uPixelTexture: { value: pixelTexture },
              uDyeTexture: { value: fluidSim.dyeTexture },
              uVelocityTexture: { value: fluidSim.velocityTexture },
              uAspect: { value: width / Math.max(height, 1) },
              uCoverTransform: { value: uCoverTransform },
              uSimEnergy: { value: 0 },
              uRadiusScale: { value: linearScale },
              uPointerVel: { value: uVelocity },
              uNoiseShift: { value: uNoiseShift },
              uRipple: { value: uRipple },
            },
          });
        } else {
          material = new THREE.ShaderMaterial({
            vertexShader: VERTEX_SHADER,
            fragmentShader: FALLBACK_SDF_SHADER,
            transparent: true,
            depthWrite: false,
            depthTest: false,
            uniforms: {
              uBaseTexture: { value: baseTexture },
              uPixelTexture: { value: pixelTexture },
              uAspect: { value: width / Math.max(height, 1) },
              uCoverTransform: { value: uCoverTransform },
              uMousePos: { value: uMousePos },
              uMoveDir: { value: uMoveDir },
              uWarpParams: { value: uWarpParams },
              uWakeParams: { value: uWakeParams },
              uBlobParams: { value: uBlobParams },
              uNoiseShift: { value: uNoiseShift },
              uRadiusScale: { value: linearScale },
              uRipple: { value: uRipple },
            },
          });
        }

        const quad = new THREE.Mesh(geometry, material);
        scene.add(quad);
        texturesLoaded = true;
        restoreAttempts = 0;

        syncCoverUniforms();
        renderSingleFrame();
        setShaderReady(true);

        if (targetActive > 0 || simEnergy > 0) {
          startLoop();
        }
      };

      const loadHtmlImage = (
        url: string,
        onLoad: (img: HTMLImageElement) => void,
      ): HTMLImageElement => {
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        img.decoding = "async";
        img.onload = () => {
          if (disposed || contextLost) return;
          onLoad(img);
        };
        img.onerror = () => {
          if (disposed || contextLost) return;
          setWebglFailed(true);
        };
        img.src = url;
        return img;
      };

      baseImg = loadHtmlImage(resolvedBaseUrl, (img) => {
        loadedBase = img;
        tryFinalizeTextures();
      });
      pixelImg = loadHtmlImage(resolvedPixelUrl, (img) => {
        loadedPixel = img;
        tryFinalizeTextures();
      });
    };

    const getCachedInteractionRect = (): DOMRect => {
      if (!cachedRect) {
        cachedRect = interactionEl.getBoundingClientRect();
      }
      return cachedRect;
    };

    const updateTargetFromPointer = (clientX: number, clientY: number) => {
      const rect = getCachedInteractionRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const ny = Math.max(
        0,
        Math.min(1, 1 - (clientY - rect.top) / rect.height),
      );

      const now = performance.now();
      const dtMove =
        lastMoveTime > 0 ? Math.max(0.008, (now - lastMoveTime) / 1000) : 0.016;
      const dx = nx - targetX;
      const dy = ny - targetY;

      rawVelX = Math.max(-2.5, Math.min(2.5, (dx / dtMove) * 0.2));
      rawVelY = Math.max(-2.5, Math.min(2.5, (dy / dtMove) * 0.2));
      lastMoveTime = now;

      targetX = nx;
      targetY = ny;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (event.type === "pointerenter") {
        cachedRect = interactionEl.getBoundingClientRect();
        hasMovedSinceEnter = false;
      }
      const wasInside = pointerInside;
      pointerInside = true;
      stickyReveal = false;
      updateTargetFromPointer(event.clientX, event.clientY);

      if (!wasInside || !hasMovedSinceEnter) {
        prevPointerX = targetX;
        prevPointerY = targetY;
        hasMovedSinceEnter = true;
        hasMoveDir = false;
        uMouse.set(targetX, targetY);
        rawVelX = 0;
        rawVelY = 0;
        triggerRipple(targetX, targetY, 0.55);
      }

      if (fluidSim && texturesLoaded && inView && !document.hidden && !contextLost) {
        const aspect = uResolution.x / Math.max(uResolution.y, 1);
        const dx = targetX - prevPointerX;
        const dy = targetY - prevPointerY;
        const dist = Math.hypot(dx, dy);

        if (dist > 0.008) {
          const dirX = dx / dist;
          const dirY = dy / dist;
          if (hasMoveDir) {
            const dirDot = prevMoveDirX * dirX + prevMoveDirY * dirY;
            if (dirDot < 0.45) {
              const turnStrength = 0.35 + 0.45 * ((1 - Math.max(-1, dirDot)) * 0.5);
              triggerRipple(targetX, targetY, turnStrength);
            }
          }
          if (dist > 0.032) {
            triggerRipple(targetX, targetY, Math.min(0.9, dist * 9.5));
          }
          prevMoveDirX = dirX;
          prevMoveDirY = dirY;
          hasMoveDir = true;
        }
        const stepSpacing = Math.max(0.008, 0.018 * linearScale);
        const steps = Math.min(6, Math.max(1, Math.ceil(dist / stepSpacing)));

        const vx = Math.max(-38, Math.min(38, dx * 420 * linearScale));
        const vy = Math.max(-38, Math.min(38, dy * 420 * linearScale));
        const radius = Math.min(0.0146, 0.0073 + dist * 0.09) * radiusSqScale;
        const dyeStep = Math.min(0.95, 0.72 / Math.sqrt(steps) + 0.24);

        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          fluidSim.splat(
            prevPointerX + dx * t,
            prevPointerY + dy * t,
            vx,
            vy,
            dyeStep,
            radius,
            aspect,
          );
        }

        // Tapered directional wake splat behind fast pointer motion for fluid trail memory
        if (dist > 0.012) {
          const wakeX = Math.max(0.02, Math.min(0.98, prevPointerX - dx * 0.35));
          const wakeY = Math.max(0.02, Math.min(0.98, prevPointerY - dy * 0.35));
          fluidSim.splat(
            wakeX,
            wakeY,
            vx * 0.65,
            vy * 0.65,
            Math.min(0.28, dist * 1.9),
            radius * 0.85,
            aspect,
          );
        }

        prevPointerX = targetX;
        prevPointerY = targetY;
        simEnergy = 1;
      }

      targetActive = 1;
      startLoop();
    };

    const handlePointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerInside = false;
      hasMovedSinceEnter = false;
      cachedRect = null;
      if (!stickyReveal) {
        targetActive = 0;
        startLoop();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      activeTouchTap = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
      };
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || !activeTouchTap) return;
      if (event.pointerId !== activeTouchTap.pointerId) return;
      const dist = Math.hypot(
        event.clientX - activeTouchTap.startX,
        event.clientY - activeTouchTap.startY,
      );
      activeTouchTap = null;
      if (dist > TOUCH_TAP_SLOP_PX) return;

      cachedRect = interactionEl.getBoundingClientRect();
      stickyReveal = !stickyReveal;
      if (stickyReveal) {
        updateTargetFromPointer(event.clientX, event.clientY);
        uMouse.set(targetX, targetY);
        rawVelX = 0;
        rawVelY = 0;
        targetActive = 1;
        simEnergy = 1;
        triggerRipple(targetX, targetY, 0.78);
        if (fluidSim && texturesLoaded && !contextLost) {
          const aspect = uResolution.x / Math.max(uResolution.y, 1);
          fluidSim.splat(
            targetX,
            targetY,
            0,
            0,
            1.0,
            0.048 * radiusSqScale,
            aspect,
          );
        }
      } else {
        targetActive = 0;
      }
      startLoop();
    };

    const handlePointerCancel = () => {
      activeTouchTap = null;
      pointerInside = false;
      hasMovedSinceEnter = false;
      cachedRect = null;
      if (!stickyReveal) {
        targetActive = 0;
        startLoop();
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      pointerInside = false;
      hasMovedSinceEnter = false;
      stickyReveal = false;
      targetActive = 0;
      simEnergy = 0;
      pointerActive = 0;
      trailStrength = 0;
      rippleAmp = 0;
      rippleProgress = 0;
      hasMoveDir = false;
      stopLoop();
      setShaderReady(false);
    };

    const handleContextRestored = () => {
      if (disposed || !contextLost || motionDisabled) return;

      restoreAttempts += 1;
      if (restoreAttempts > MAX_CONTEXT_RESTORE_ATTEMPTS) {
        contextLost = false;
        disposeWebGLResources(true);
        setShaderReady(false);
        setWebglFailed(true);
        return;
      }

      contextLost = false;
      texturesLoaded = false;
      initialized = false;
      disposeWebGLResources(false);
      initWebGL();
    };

    const invalidateRect = () => {
      cachedRect = null;
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(resizeRenderer);
      ro.observe(container);
    } else {
      window.addEventListener("resize", resizeRenderer, { passive: true });
    }

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            inView = entry.isIntersecting;
          }
          if (inView) {
            if (!initialized && initScheduled && !contextLost) initWebGL();
            else if (texturesLoaded && !contextLost) renderSingleFrame();
          } else {
            pointerInside = false;
            stickyReveal = false;
            targetActive = 0;
            stopLoop();
          }
        },
        { threshold: 0.01 },
      );
      io.observe(interactionEl);
    } else {
      inView = true;
    }

    initRafId = window.requestAnimationFrame(() => {
      initRafId = 0;
      if (disposed || contextLost) return;
      initScheduled = true;
      if (inView && !initialized) {
        initWebGL();
      }
    });

    const handleVisibilityPause = () => {
      if (document.hidden) {
        pointerInside = false;
        stickyReveal = false;
        targetActive = 0;
        stopLoop();
      } else if (texturesLoaded && inView && !contextLost) {
        renderSingleFrame();
      }
    };

    interactionEl.addEventListener("pointerenter", handlePointerMove, {
      passive: true,
    });
    interactionEl.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    interactionEl.addEventListener("pointerleave", handlePointerLeave, {
      passive: true,
    });
    interactionEl.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    interactionEl.addEventListener("pointerup", handlePointerUp, {
      passive: true,
    });
    interactionEl.addEventListener("pointercancel", handlePointerCancel, {
      passive: true,
    });
    window.addEventListener("scroll", invalidateRect, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityPause);
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    return () => {
      disposed = true;
      activeTouchTap = null;
      if (initRafId !== 0) {
        window.cancelAnimationFrame(initRafId);
        initRafId = 0;
      }
      stopLoop();
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener("resize", resizeRenderer);
      window.removeEventListener("scroll", invalidateRect);
      interactionEl.removeEventListener("pointerenter", handlePointerMove);
      interactionEl.removeEventListener("pointermove", handlePointerMove);
      interactionEl.removeEventListener("pointerleave", handlePointerLeave);
      interactionEl.removeEventListener("pointerdown", handlePointerDown);
      interactionEl.removeEventListener("pointerup", handlePointerUp);
      interactionEl.removeEventListener("pointercancel", handlePointerCancel);
      document.removeEventListener("visibilitychange", handleVisibilityPause);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);

      for (const pendingImg of [baseImg, pixelImg]) {
        if (pendingImg) {
          const isPending = !pendingImg.complete;
          pendingImg.onload = null;
          pendingImg.onerror = null;
          if (isPending) pendingImg.src = "";
        }
      }
      baseImg = null;
      pixelImg = null;

      disposeWebGLResources(contextLost);
    };
  }, [
    baseSrc,
    motionDisabled,
    pixelSrc,
    portraitRef,
    radiusScale,
    sizes,
    webglFailed,
  ]);

  if (motionDisabled || webglFailed) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-1 transition-opacity duration-300 ${
        shaderReady ? "opacity-100" : "opacity-0"
      }`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}