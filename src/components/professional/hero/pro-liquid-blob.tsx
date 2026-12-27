"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import {
  createPencilBakeContext,
  runLuminanceRows,
  runPencilPass1Rows,
  runPencilPass2Rows,
} from "@/components/professional/hero/colored-pencil-bake";
import type {
  PencilWorkerRequest,
  PencilWorkerResponse,
} from "@/components/professional/hero/colored-pencil.worker";
import { useProMotionDisabled } from "@/components/professional/motion/pro-motion";

export interface BlobInitialTrigger {
  x: number;
  y: number;
  sticky: boolean;
}

interface ProLiquidBlobProps {
  src: string;
  sizes: string;
  portraitRef: RefObject<HTMLDivElement | null>;
  portraitImgRef?: RefObject<HTMLImageElement | null>;
  initialTriggerRef?: RefObject<BlobInitialTrigger | null>;
}

interface CachedPencilBake {
  key: string;
  width: number;
  height: number;
  pixels: Uint8ClampedArray;
}

interface InFlightPencilBake {
  key: string;
  subscribers: number;
  settled: boolean;
  promise: Promise<CachedPencilBake | null>;
  cancel: () => void;
}

interface PencilBakeLease {
  promise: Promise<CachedPencilBake | null>;
  release: () => void;
}

let cachedPencilBake: CachedPencilBake | null = null;
let inFlightPencilBake: InFlightPencilBake | null = null;
let activeBlobConsumers = 0;

const MAX_DPR = 2;
const MAX_CONTEXT_RESTORE_ATTEMPTS = 2;
const TOUCH_TAP_SLOP_PX = 8;

interface ActiveTouchTap {
  pointerId: number;
  startX: number;
  startY: number;
}

function getReadyDomPortraitUrl(
  domImg: HTMLImageElement | null | undefined,
): string | null {
  if (!domImg || !domImg.complete || domImg.naturalWidth <= 0) {
    return null;
  }
  const candidate = domImg.currentSrc?.trim();
  if (!candidate) return null;
  return candidate;
}

const VERTEX_SHADER = /* glsl */ `
uniform float uAspect;
uniform vec4 uCoverTransform;

varying vec2 vPos;
varying vec2 vCoverUv;

void main() {
  vPos = vec2(uv.x * uAspect, uv.y);
  vCoverUv = uv * uCoverTransform.xy + uCoverTransform.zw;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform sampler2D uTexture;
uniform sampler2D uPencilTexture;
uniform vec2 uMousePos;
uniform vec2 uMoveDir;
uniform vec4 uWarpParams;
uniform vec4 uWakeParams;
uniform vec4 uBlobParams;
uniform vec4 uNoiseShift;

varying vec2 vPos;
varying vec2 vCoverUv;

// Ashima 2D Simplex Noise for organic reveal contour & paper-tooth transition
vec3 mod289(vec3 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec2 mod289(vec2 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec3 permute(vec3 x) {
  return mod289(((x * 34.0) + 1.0) * x);
}

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

// Smooth minimum blends main droplet with velocity wake
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

void main() {
  vec2 coverUv = clamp(vCoverUv, vec2(0.001), vec2(0.999));
  vec4 originalSample = texture2D(uTexture, coverUv);

  float activeEase = uBlobParams.x;
  if (activeEase <= 0.0001) {
    gl_FragColor = vec4(clamp(originalSample.rgb, 0.0, 1.0), originalSample.a);
    return;
  }

  vec2 perpDir = vec2(-uMoveDir.y, uMoveDir.x);
  vec2 delta = vPos - uMousePos;
  float along = dot(delta, uMoveDir);
  float across = dot(delta, perpDir);

  float tailCompress = along < 0.0 ? uWarpParams.x : uWarpParams.y;
  float primaryDist = length(vec2(along * tailCompress, across * uWarpParams.z));
  float wakeDist = length(vPos - uWakeParams.xy) + uWakeParams.z;
  float liquidField = smin(primaryDist, wakeDist, uWarpParams.w);

  // Skip all 4 snoise calls and pencil texture fetch outside max noise perturbation bound
  if (liquidField >= uWakeParams.w) {
    gl_FragColor = vec4(clamp(originalSample.rgb, 0.0, 1.0), originalSample.a);
    return;
  }

  // Subtle ambient drift along contour so reveal edge breathes softly while active
  vec2 noiseCoord = vPos * 3.1 + uNoiseShift.xy;
  float n1 = snoise(noiseCoord);
  float n2 = snoise(noiseCoord * 1.9 - uNoiseShift.zw);
  float organicRipple = n1 * 0.65 + n2 * 0.35;

  // Add paper-tooth micro grain along the mask edge so transition feels hand-drawn on paper
  float grainNoise = snoise(vPos * 32.0 + vec2(n1 * 1.8, n2 * 1.8));
  float strokeFeather =
    snoise(vec2((along + across) * 16.0, (across - along) * 38.0)) * 0.45 +
    grainNoise * 0.55;
  float distortedDist =
    liquidField - organicRipple * uBlobParams.w - strokeFeather * 0.016;

  // GLSL ES requires edge0 < edge1 for well-defined smoothstep across all GPU drivers
  float mask =
    (1.0 - smoothstep(uBlobParams.y, uBlobParams.z, distortedDist)) * activeEase;

  if (mask <= 0.0) {
    gl_FragColor = vec4(clamp(originalSample.rgb, 0.0, 1.0), originalSample.a);
    return;
  }

  vec4 pencilSample = texture2D(uPencilTexture, coverUv);
  vec3 finalColor = mix(originalSample.rgb, pencilSample.rgb, mask);
  float finalAlpha = mix(originalSample.a, pencilSample.a, mask);

  gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), finalAlpha);
}
`;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function createColoredPencilDataTexture(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
): THREE.DataTexture {
  const tex = new THREE.DataTexture(
    pixels,
    width,
    height,
    THREE.RGBAFormat,
    THREE.UnsignedByteType,
    THREE.UVMapping,
    THREE.ClampToEdgeWrapping,
    THREE.ClampToEdgeWrapping,
    THREE.LinearFilter,
    THREE.LinearFilter,
  );
  tex.colorSpace = THREE.NoColorSpace;
  tex.flipY = true;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function extractImageDataOnTempCanvas(
  img: HTMLImageElement,
  width: number,
  height: number,
): ImageData | null {
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = width;
  tempCanvas.height = height;

  const ctx = tempCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    tempCanvas.width = 0;
    tempCanvas.height = 0;
    return null;
  }

  try {
    ctx.drawImage(img, 0, 0, width, height);
    return ctx.getImageData(0, 0, width, height);
  } catch {
    return null;
  } finally {
    tempCanvas.width = 0;
    tempCanvas.height = 0;
  }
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

function startCooperativeSliceBake(
  img: HTMLImageElement,
  width: number,
  height: number,
): { promise: Promise<Uint8ClampedArray | null>; cancel: () => void } {
  const imageData = extractImageDataOnTempCanvas(img, width, height);
  if (!imageData) {
    return { promise: Promise.resolve(null), cancel: () => {} };
  }

  let cancelled = false;
  let timerId = 0;
  let resolveOuter: ((pixels: Uint8ClampedArray | null) => void) | null = null;

  const promise = new Promise<Uint8ClampedArray | null>((resolve) => {
    resolveOuter = resolve;
    const ctx = createPencilBakeContext(imageData.data, width, height);
    let stage: 0 | 1 | 2 = 0;
    let row = 0;

    const stepSlice = () => {
      timerId = 0;
      if (cancelled) return;
      const sliceStart = performance.now();
      while (!cancelled) {
        const rowStep = stage === 2 ? 4 : 16;
        const nextRow = Math.min(height, row + rowStep);
        if (stage === 0) {
          runLuminanceRows(ctx, row, nextRow);
        } else if (stage === 1) {
          runPencilPass1Rows(ctx, row, nextRow);
        } else {
          runPencilPass2Rows(ctx, row, nextRow);
        }

        row = nextRow;
        if (row >= height) {
          if (stage < 2) {
            stage = (stage + 1) as 0 | 1 | 2;
            row = 0;
          } else {
            if (!cancelled) resolve(ctx.src);
            return;
          }
        }

        if (performance.now() - sliceStart >= 6) {
          if (!cancelled) {
            timerId = window.setTimeout(stepSlice, 0);
          }
          return;
        }
      }
    };

    timerId = window.setTimeout(stepSlice, 0);
  });

  const cancel = () => {
    if (cancelled) return;
    cancelled = true;
    if (timerId !== 0) {
      window.clearTimeout(timerId);
      timerId = 0;
    }
    resolveOuter?.(null);
  };

  return { promise, cancel };
}

function createReleaseHandle(entry: InFlightPencilBake): () => void {
  let released = false;
  return () => {
    if (released) return;
    released = true;
    entry.subscribers = Math.max(0, entry.subscribers - 1);
    if (entry.subscribers === 0 && !entry.settled) {
      entry.cancel();
    }
  };
}

function acquirePencilBake(
  cacheKey: string,
  img: HTMLImageElement,
  width: number,
  height: number,
): PencilBakeLease {
  if (
    cachedPencilBake &&
    cachedPencilBake.key === cacheKey &&
    cachedPencilBake.width === width &&
    cachedPencilBake.height === height
  ) {
    return {
      promise: Promise.resolve(cachedPencilBake),
      release: () => {},
    };
  }

  if (inFlightPencilBake && inFlightPencilBake.key === cacheKey) {
    inFlightPencilBake.subscribers += 1;
    return {
      promise: inFlightPencilBake.promise,
      release: createReleaseHandle(inFlightPencilBake),
    };
  }

  // Cancel any superseded in-flight bake for an older image key/dimension
  if (inFlightPencilBake && inFlightPencilBake.subscribers === 0) {
    inFlightPencilBake.cancel();
  }

  const jobId = Date.now();
  let activeWorker: Worker | null = null;
  let sliceTask: ReturnType<typeof startCooperativeSliceBake> | null = null;

  const entry: InFlightPencilBake = {
    key: cacheKey,
    subscribers: 1,
    settled: false,
    promise: Promise.resolve(null),
    cancel: () => {},
  };

  const cleanupWorker = () => {
    if (!activeWorker) return;
    activeWorker.onmessage = null;
    activeWorker.onerror = null;
    activeWorker.terminate();
    activeWorker = null;
  };

  entry.promise = new Promise<CachedPencilBake | null>((resolve) => {
    const finish = (pixels: Uint8ClampedArray | null) => {
      if (entry.settled) return;
      entry.settled = true;
      const result = pixels ? { key: cacheKey, width, height, pixels } : null;
      if (result) cachedPencilBake = result;
      if (inFlightPencilBake === entry) {
        inFlightPencilBake = null;
      }
      resolve(result);
    };

    entry.cancel = () => {
      if (entry.settled) return;
      entry.settled = true;
      cleanupWorker();
      sliceTask?.cancel();
      sliceTask = null;
      if (inFlightPencilBake === entry) {
        inFlightPencilBake = null;
      }
      resolve(null);
    };

    const runFallback = () => {
      if (entry.settled) return;
      sliceTask = startCooperativeSliceBake(img, width, height);
      void sliceTask.promise.then((pixels) => {
        sliceTask = null;
        finish(pixels);
      });
    };

    if (typeof Worker === "undefined") {
      runFallback();
      return;
    }

    try {
      activeWorker = new Worker(
        new URL("./colored-pencil.worker.ts", import.meta.url),
        { type: "module" },
      );
    } catch {
      activeWorker = null;
      runFallback();
      return;
    }

    let triedBitmap = false;

    const startBufferTransfer = (): boolean => {
      if (entry.settled || !activeWorker) return false;
      const imageData = extractImageDataOnTempCanvas(img, width, height);
      if (!imageData) return false;
      const transferBuffer = imageData.data.buffer as ArrayBuffer;
      const req: PencilWorkerRequest = {
        jobId,
        kind: "buffer",
        buffer: transferBuffer,
        width,
        height,
      };
      activeWorker.postMessage(req, [transferBuffer]);
      return true;
    };

    activeWorker.onmessage = (event: MessageEvent<PencilWorkerResponse>) => {
      if (entry.settled) return;
      const data = event.data;
      if (data.jobId !== jobId) return;

      if (data.ok) {
        cleanupWorker();
        finish(new Uint8ClampedArray(data.buffer));
        return;
      }

      if (triedBitmap) {
        triedBitmap = false;
        if (startBufferTransfer()) return;
      }

      cleanupWorker();
      runFallback();
    };

    activeWorker.onerror = () => {
      if (entry.settled) return;
      cleanupWorker();
      runFallback();
    };

    const supportsOffscreenBitmap =
      typeof OffscreenCanvas !== "undefined" &&
      typeof createImageBitmap === "function";

    if (supportsOffscreenBitmap) {
      triedBitmap = true;
      createImageBitmap(img)
        .then((bitmap) => {
          if (entry.settled || !activeWorker) {
            bitmap.close();
            return;
          }
          const req: PencilWorkerRequest = {
            jobId,
            kind: "bitmap",
            bitmap,
            width,
            height,
          };
          activeWorker.postMessage(req, [bitmap]);
        })
        .catch(() => {
          if (entry.settled) return;
          triedBitmap = false;
          if (!startBufferTransfer()) {
            cleanupWorker();
            runFallback();
          }
        });
      return;
    }

    if (!startBufferTransfer()) {
      cleanupWorker();
      runFallback();
    }
  });

  inFlightPencilBake = entry;
  return {
    promise: entry.promise,
    release: createReleaseHandle(entry),
  };
}

/**
 * Interactive Colored Pencil Portrait Reveal rendered inside the split Hero frame.
 * - Keeps the original portrait 100% visible by default.
 * - Pre-bakes a one-time structure-preserving colored pencil illustration DataTexture.
 * - Smoothly reveals the hand-drawn treatment under pointer/touch/keyboard interaction
 *   with directional velocity trail, and fades back cleanly on leave/toggle/blur.
 */
export function ProLiquidBlob({
  src,
  sizes,
  portraitRef,
  portraitImgRef,
  initialTriggerRef,
}: ProLiquidBlobProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const motionDisabled = useProMotionDisabled();
  const [shaderReady, setShaderReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const interactionEl = portraitRef.current;
    if (
      !container ||
      !canvas ||
      !interactionEl ||
      motionDisabled ||
      webglFailed
    ) {
      return;
    }

    activeBlobConsumers += 1;

    let disposed = false;
    let initialized = false;
    let initScheduled = false;
    let initRafId = 0;
    let inView = false;
    let texturesLoaded = false;
    let contextLost = false;
    let restoreAttempts = 0;
    let bakeGeneration = 0;
    let releaseActiveBake: (() => void) | null = null;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.OrthographicCamera | null = null;
    let geometry: THREE.PlaneGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let texture: THREE.Texture | null = null;
    let pencilTexture: THREE.DataTexture | null = null;
    let portraitImg: HTMLImageElement | null = null;
    let rafId = 0;

    const uMouse = new THREE.Vector2(0.5, 0.5);
    const uVelocity = new THREE.Vector2(0, 0);
    const uResolution = new THREE.Vector2(1, 1);
    const uImageRes = new THREE.Vector2(1, 1);
    const uCoverTransform = new THREE.Vector4(1, 1, 0, 0);
    const uMousePos = new THREE.Vector2(0.5, 0.5);
    const uMoveDir = new THREE.Vector2(0, 1);
    const uWarpParams = new THREE.Vector4(1, 1, 1, 0.0112);
    const uWakeParams = new THREE.Vector4(0.5, 0.5, 0.065, 0.1084);
    const uBlobParams = new THREE.Vector4(0, -0.044, 0.044, 0.04);
    const uNoiseShift = new THREE.Vector4(0, 0, 0, 0);

    let targetX = 0.5;
    let targetY = 0.5;
    let prevTargetX = 0.5;
    let prevTargetY = 0.5;
    let pointerInside = false;
    let stickyReveal = false;
    let activeTouchTap: ActiveTouchTap | null = null;
    let targetActive = 0;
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

      // Matches CSS object-fit: cover with object-position: 50% 18%
      if (canvasAspect > imageAspect) {
        scaleY = imageAspect / canvasAspect;
        offsetY = (1 - scaleY) * (1 - 0.18);
      } else {
        scaleX = canvasAspect / imageAspect;
        offsetX = (1 - scaleX) * 0.5;
      }

      material.uniforms.uAspect.value = canvasAspect;
      uCoverTransform.set(scaleX, scaleY, offsetX, offsetY);
    };

    const syncDynamicUniforms = () => {
      if (!material) return;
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
      const sminK = 0.14 * Math.max(stretch, 0.08);

      const wakeCenterX = mousePosX - moveDirX * (0.13 * stretch);
      const wakeCenterY = mousePosY - moveDirY * (0.13 * stretch);
      const wakeBias = 0.065 - 0.028 * stretch;

      const clampedActive = Math.max(0, Math.min(1, pointerActive));
      const activeEase =
        clampedActive * clampedActive * (3 - 2 * clampedActive);
      const baseRadius = 0.26 * activeEase + stretch * 0.055;
      const feather = 0.044 + stretch * 0.016;
      const edge0 = baseRadius - feather;
      const edge1 = baseRadius + feather;
      const rippleAmp = 0.04 + 0.02 * stretch;
      // Bounds max downward noise shift (|snoise| < 1 -> max sum = rippleAmp + 0.016)
      const maxRevealDist = edge1 + (rippleAmp + 0.016) * 1.15;

      uMousePos.set(mousePosX, mousePosY);
      uMoveDir.set(moveDirX, moveDirY);
      uWarpParams.set(tailCompressNeg, tailCompressPos, lateralSqueeze, sminK);
      uWakeParams.set(wakeCenterX, wakeCenterY, wakeBias, maxRevealDist);
      uBlobParams.set(activeEase, edge0, edge1, rippleAmp);
      uNoiseShift.set(
        simTime * 0.2,
        -simTime * 0.16,
        simTime * 0.26,
        simTime * 0.14,
      );
    };

    const renderSingleFrame = () => {
      if (contextLost || !renderer || !scene || !camera || !texturesLoaded) {
        return;
      }
      syncDynamicUniforms();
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
      if (!skipGlDelete) {
        texture?.dispose();
        pencilTexture?.dispose();
        geometry?.dispose();
        material?.dispose();
      }
      renderer?.dispose();
      texture = null;
      pencilTexture = null;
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
          ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
          : 1 / 60;
      lastTime = now;
      simTime += dt;

      const posFollow = 1 - Math.exp(-14 * dt);
      uMouse.x = lerp(uMouse.x, targetX, posFollow);
      uMouse.y = lerp(uMouse.y, targetY, posFollow);

      // Decay velocity smoothly when pointer rests still while keeping reveal open inside portrait
      if (now - lastMoveTime > 48) {
        const stopDecay = Math.exp(-9 * dt);
        rawVelX *= stopDecay;
        rawVelY *= stopDecay;
      }

      const velFollow = 1 - Math.exp(-11 * dt);
      velX = lerp(velX, rawVelX, velFollow);
      velY = lerp(velY, rawVelY, velFollow);
      uVelocity.set(velX, velY);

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

      if (targetActive > 0 || pointerActive > 0.003 || trailStrength > 0.003) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        pointerActive = 0;
        trailStrength = 0;
        velX = 0;
        velY = 0;
        uVelocity.set(0, 0);
        renderSingleFrame();
        lastTime = 0;
      }
    };

    const ensureLoop = () => {
      if (
        disposed ||
        contextLost ||
        rafId !== 0 ||
        !texturesLoaded ||
        !inView ||
        document.hidden
      ) {
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const resizeRenderer = () => {
      if (contextLost || !renderer || !container) return;
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
      renderer.setSize(width, height, false);
      uResolution.set(width, height);
      syncCoverUniforms();
      renderSingleFrame();
    };

    const initWebGL = () => {
      if (initialized || disposed || contextLost) return;
      initialized = true;

      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: false,
          antialias: false,
          powerPreference: "high-performance",
          depth: false,
          stencil: false,
        });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.NoToneMapping;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));

        scene = new THREE.Scene();
        camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        geometry = new THREE.PlaneGeometry(2, 2);

        material = new THREE.ShaderMaterial({
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
          depthTest: false,
          depthWrite: false,
          uniforms: {
            uTexture: { value: null },
            uPencilTexture: { value: null },
            uAspect: { value: 1 },
            uCoverTransform: { value: uCoverTransform },
            uMousePos: { value: uMousePos },
            uMoveDir: { value: uMoveDir },
            uWarpParams: { value: uWarpParams },
            uWakeParams: { value: uWakeParams },
            uBlobParams: { value: uBlobParams },
            uNoiseShift: { value: uNoiseShift },
          },
        });

        const quad = new THREE.Mesh(geometry, material);
        scene.add(quad);
      } catch {
        disposeWebGLResources(true);
        setShaderReady(false);
        setWebglFailed(true);
        return;
      }

      resizeRenderer();

      const applyBakedResult = (baked: CachedPencilBake) => {
        if (disposed || contextLost || !material || !texture) return;
        pencilTexture?.dispose();
        const bakedTex = createColoredPencilDataTexture(
          baked.pixels,
          baked.width,
          baked.height,
        );
        pencilTexture = bakedTex;

        uImageRes.set(baked.width, baked.height);
        material.uniforms.uTexture.value = texture;
        material.uniforms.uPencilTexture.value = pencilTexture;
        syncCoverUniforms();
        texturesLoaded = true;

        const pendingTrigger = initialTriggerRef?.current ?? null;
        if (pendingTrigger && initialTriggerRef) {
          initialTriggerRef.current = null;
          uMouse.set(pendingTrigger.x, pendingTrigger.y);
          targetX = pendingTrigger.x;
          targetY = pendingTrigger.y;
          prevTargetX = pendingTrigger.x;
          prevTargetY = pendingTrigger.y;
          stickyReveal = pendingTrigger.sticky;
          pointerInside = !pendingTrigger.sticky;
          targetActive = 1;
          lastMoveTime = performance.now();
        }

        renderSingleFrame();
        setShaderReady(true);
        if (targetActive > 0 && inView && !document.hidden) {
          ensureLoop();
        }
      };

      const hydrateFromImage = (loadedImg: HTMLImageElement) => {
        if (disposed || contextLost || !material) return;

        const width = loadedImg.naturalWidth || loadedImg.width;
        const height = loadedImg.naturalHeight || loadedImg.height;
        if (width <= 0 || height <= 0) {
          setWebglFailed(true);
          return;
        }

        const currentGen = ++bakeGeneration;

        // Assign immediately so cleanup disposes baseTex even if unmounted mid-worker
        texture?.dispose();
        const baseTex = new THREE.Texture(loadedImg);
        baseTex.colorSpace = THREE.NoColorSpace;
        baseTex.wrapS = THREE.ClampToEdgeWrapping;
        baseTex.wrapT = THREE.ClampToEdgeWrapping;
        baseTex.minFilter = THREE.LinearFilter;
        baseTex.magFilter = THREE.LinearFilter;
        baseTex.generateMipmaps = false;
        baseTex.needsUpdate = true;
        texture = baseTex;

        const cacheKey = `${loadedImg.currentSrc || src}@${width}x${height}`;
        if (
          cachedPencilBake &&
          cachedPencilBake.key === cacheKey &&
          cachedPencilBake.width === width &&
          cachedPencilBake.height === height
        ) {
          releaseActiveBake?.();
          releaseActiveBake = null;
          applyBakedResult(cachedPencilBake);
          return;
        }

        const prevRelease = releaseActiveBake;
        const lease = acquirePencilBake(cacheKey, loadedImg, width, height);
        releaseActiveBake = lease.release;
        prevRelease?.();

        void lease.promise.then((baked) => {
          if (releaseActiveBake === lease.release) {
            releaseActiveBake = null;
          }
          if (disposed || contextLost || currentGen !== bakeGeneration) {
            return;
          }
          if (!baked) {
            if (texture === baseTex) {
              baseTex.dispose();
              texture = null;
            }
            setWebglFailed(true);
            return;
          }
          if (texture !== baseTex) {
            return;
          }
          applyBakedResult(baked);
        });
      };

      if (
        portraitImg &&
        portraitImg.complete &&
        portraitImg.naturalWidth > 0
      ) {
        hydrateFromImage(portraitImg);
        return;
      }

      if (portraitImg) {
        portraitImg.onload = null;
        portraitImg.onerror = null;
      }

      const img = new window.Image();
      img.decoding = "async";

      const domSrc = getReadyDomPortraitUrl(portraitImgRef?.current);
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const targetW = Math.max(
        390,
        Math.round((uResolution.x || container.clientWidth || 440) * dpr),
      );
      const optimizedFallbackUrl = getOptimizedImageUrl(
        src,
        sizes,
        targetW,
      ).trim();
      const rawSrc = src.trim();
      const fallbackUrl = optimizedFallbackUrl || rawSrc;
      const initialUrl = domSrc ?? fallbackUrl;

      if (!initialUrl) {
        setWebglFailed(true);
        return;
      }

      let fallbackStage: "dom" | "optimized" | "raw" = domSrc
        ? "dom"
        : optimizedFallbackUrl && optimizedFallbackUrl !== rawSrc
          ? "optimized"
          : "raw";

      img.onload = () => {
        if (disposed) return;
        hydrateFromImage(img);
      };

      img.onerror = () => {
        if (disposed) return;
        if (
          fallbackStage === "dom" &&
          fallbackUrl &&
          fallbackUrl !== initialUrl
        ) {
          fallbackStage =
            optimizedFallbackUrl && optimizedFallbackUrl !== rawSrc
              ? "optimized"
              : "raw";
          img.src = fallbackUrl;
          return;
        }
        if (
          fallbackStage !== "raw" &&
          rawSrc &&
          img.getAttribute("src") !== rawSrc
        ) {
          fallbackStage = "raw";
          img.src = rawSrc;
          return;
        }
        setWebglFailed(true);
      };

      img.src = initialUrl;
      portraitImg = img;
    };

    const clearTouchTap = (pointerId?: number) => {
      if (
        pointerId === undefined ||
        activeTouchTap?.pointerId === pointerId
      ) {
        activeTouchTap = null;
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        if (
          !activeTouchTap ||
          event.pointerId !== activeTouchTap.pointerId
        ) {
          return;
        }
        if (
          Math.hypot(
            event.clientX - activeTouchTap.startX,
            event.clientY - activeTouchTap.startY,
          ) > TOUCH_TAP_SLOP_PX
        ) {
          activeTouchTap = null;
        }
        return;
      }

      if (contextLost || !inView || document.hidden) {
        return;
      }
      if (!initialized) initWebGL();
      stickyReveal = false;

      const rect = interactionEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.max(
        0,
        Math.min(1, (event.clientX - rect.left) / rect.width),
      );
      const ny = Math.max(
        0,
        Math.min(1, 1 - (event.clientY - rect.top) / rect.height),
      );
      const now = performance.now();

      if (!pointerInside || (targetActive === 0 && pointerActive < 0.05)) {
        uMouse.set(nx, ny);
        prevTargetX = nx;
        prevTargetY = ny;
        rawVelX = 0;
        rawVelY = 0;
      } else {
        const dt = Math.max(0.008, (now - lastMoveTime) / 1000);
        const aspect = uResolution.x / Math.max(uResolution.y, 1);
        const dx = (nx - prevTargetX) * aspect;
        const dy = ny - prevTargetY;
        rawVelX = Math.max(-4, Math.min(4, (dx / dt) * 0.5));
        rawVelY = Math.max(-4, Math.min(4, (dy / dt) * 0.5));
        prevTargetX = nx;
        prevTargetY = ny;
      }

      pointerInside = true;
      targetX = nx;
      targetY = ny;
      targetActive = 1;
      lastMoveTime = now;
      ensureLoop();
    };

    const handlePointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        clearTouchTap(event.pointerId);
      }
      pointerInside = false;
      if (!stickyReveal && targetActive !== 0) {
        targetActive = 0;
        ensureLoop();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        return;
      }
      if (contextLost || !inView || document.hidden) {
        activeTouchTap = null;
        return;
      }
      activeTouchTap = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
      };
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        return;
      }
      const pendingTap = activeTouchTap;
      if (!pendingTap || event.pointerId !== pendingTap.pointerId) {
        return;
      }
      activeTouchTap = null;

      if (contextLost || !inView || document.hidden) {
        return;
      }
      if (
        Math.hypot(
          event.clientX - pendingTap.startX,
          event.clientY - pendingTap.startY,
        ) > TOUCH_TAP_SLOP_PX
      ) {
        return;
      }

      const rect = interactionEl.getBoundingClientRect();
      if (
        rect.width <= 0 ||
        rect.height <= 0 ||
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        return;
      }

      if (initialTriggerRef) {
        initialTriggerRef.current = null;
      }
      if (!initialized) initWebGL();

      if (stickyReveal && targetActive > 0) {
        stickyReveal = false;
        targetActive = 0;
        ensureLoop();
        return;
      }

      const nx = Math.max(
        0,
        Math.min(1, (event.clientX - rect.left) / rect.width),
      );
      const ny = Math.max(
        0,
        Math.min(1, 1 - (event.clientY - rect.top) / rect.height),
      );

      uMouse.set(nx, ny);
      targetX = nx;
      targetY = ny;
      prevTargetX = nx;
      prevTargetY = ny;
      rawVelX = 0;
      rawVelY = 0;
      stickyReveal = true;
      targetActive = 1;
      lastMoveTime = performance.now();
      ensureLoop();
    };

    const handlePointerCancel = (event: PointerEvent) => {
      clearTouchTap(event.pointerId);
      if (initialTriggerRef) {
        initialTriggerRef.current = null;
      }
      pointerInside = false;
      if (stickyReveal || targetActive !== 0) {
        stickyReveal = false;
        targetActive = 0;
        ensureLoop();
      }
    };

    const handleLostPointerCapture = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        clearTouchTap(event.pointerId);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (contextLost || !inView || document.hidden) return;
      if (event.key === "Escape") {
        if (stickyReveal || targetActive > 0) {
          stickyReveal = false;
          targetActive = 0;
          ensureLoop();
        }
        return;
      }
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (!initialized) initWebGL();

      if (stickyReveal && targetActive > 0) {
        stickyReveal = false;
        targetActive = 0;
        ensureLoop();
        return;
      }

      uMouse.set(0.5, 0.56);
      targetX = 0.5;
      targetY = 0.56;
      prevTargetX = 0.5;
      prevTargetY = 0.56;
      rawVelX = 0;
      rawVelY = 0;
      stickyReveal = true;
      targetActive = 1;
      lastMoveTime = performance.now();
      ensureLoop();
    };

    const handleBlur = () => {
      if (stickyReveal) {
        stickyReveal = false;
        targetActive = 0;
        ensureLoop();
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (disposed) return;
      contextLost = true;
      bakeGeneration += 1;
      texturesLoaded = false;
      pointerInside = false;
      stickyReveal = false;
      targetActive = 0;
      pointerActive = 0;
      velX = 0;
      velY = 0;
      rawVelX = 0;
      rawVelY = 0;
      trailStrength = 0;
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

      // Clear invalidated Three.js wrappers cleanly before rebuilding on restored WebGL context
      disposeWebGLResources(false);
      initWebGL();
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

    // Defer WebGL + shader setup to next frame so Strict Mode double-mount cancels before creating a context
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
    interactionEl.addEventListener("pointercancel", handlePointerCancel, {
      passive: true,
    });
    interactionEl.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    interactionEl.addEventListener("pointerup", handlePointerUp, {
      passive: true,
    });
    interactionEl.addEventListener(
      "lostpointercapture",
      handleLostPointerCapture,
      { passive: true },
    );
    interactionEl.addEventListener("keydown", handleKeyDown);
    interactionEl.addEventListener("blur", handleBlur);
    document.addEventListener("visibilitychange", handleVisibilityPause);
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    return () => {
      disposed = true;
      bakeGeneration += 1;
      clearTouchTap();
      if (initRafId !== 0) {
        window.cancelAnimationFrame(initRafId);
        initRafId = 0;
      }
      stopLoop();
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener("resize", resizeRenderer);
      interactionEl.removeEventListener("pointerenter", handlePointerMove);
      interactionEl.removeEventListener("pointermove", handlePointerMove);
      interactionEl.removeEventListener("pointerleave", handlePointerLeave);
      interactionEl.removeEventListener("pointercancel", handlePointerCancel);
      interactionEl.removeEventListener("pointerdown", handlePointerDown);
      interactionEl.removeEventListener("pointerup", handlePointerUp);
      interactionEl.removeEventListener(
        "lostpointercapture",
        handleLostPointerCapture,
      );
      interactionEl.removeEventListener("keydown", handleKeyDown);
      interactionEl.removeEventListener("blur", handleBlur);
      document.removeEventListener("visibilitychange", handleVisibilityPause);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);

      releaseActiveBake?.();
      releaseActiveBake = null;

      if (portraitImg) {
        const isPending = !portraitImg.complete;
        portraitImg.onload = null;
        portraitImg.onerror = null;
        if (isPending) {
          portraitImg.src = "";
        }
        portraitImg = null;
      }

      disposeWebGLResources(contextLost);

      activeBlobConsumers = Math.max(0, activeBlobConsumers - 1);
      if (activeBlobConsumers === 0) {
        cachedPencilBake = null;
      }
    };
  }, [
    initialTriggerRef,
    motionDisabled,
    portraitImgRef,
    portraitRef,
    sizes,
    src,
    webglFailed,
  ]);

  if (motionDisabled || webglFailed) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[1] contrast-[1.04] brightness-[0.94] transition-opacity duration-300 ${
        shaderReady ? "opacity-100" : "opacity-0"
      }`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
