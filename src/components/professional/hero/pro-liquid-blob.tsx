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
import {
  useFinePointer,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";

interface ProLiquidBlobProps {
  src: string;
  sizes: string;
  portraitRef: RefObject<HTMLDivElement | null>;
}

const MAX_DPR = 2;

const VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform sampler2D uTexture;
uniform sampler2D uPencilTexture;
uniform vec2 uResolution;
uniform vec2 uImageResolution;
uniform vec2 uMouse;
uniform vec2 uVelocity;
uniform float uTime;
uniform float uTrailStrength;
uniform float uPointerActive;

varying vec2 vUv;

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

// Matches CSS object-fit: cover with object-position: 50% 18%
vec2 getCoverUv(vec2 uv, vec2 res, vec2 imgRes, vec2 focus) {
  float canvasAspect = res.x / max(res.y, 1.0);
  float imageAspect = imgRes.x / max(imgRes.y, 1.0);
  vec2 outUv = uv;

  if (canvasAspect > imageAspect) {
    float scaleY = imageAspect / canvasAspect;
    outUv.y = uv.y * scaleY + (1.0 - scaleY) * (1.0 - focus.y);
  } else {
    float scaleX = canvasAspect / imageAspect;
    outUv.x = uv.x * scaleX + (1.0 - scaleX) * focus.x;
  }

  return clamp(outUv, vec2(0.001), vec2(0.999));
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = vec2(vUv.x * aspect, vUv.y);
  vec2 mousePos = vec2(uMouse.x * aspect, uMouse.y);

  // Subtle ambient drift along contour so reveal edge breathes softly while active
  vec2 noiseCoord = p * 3.1 + vec2(uTime * 0.2, -uTime * 0.16);
  float n1 = snoise(noiseCoord);
  float n2 = snoise(noiseCoord * 1.9 - vec2(uTime * 0.26, uTime * 0.14));
  float organicRipple = n1 * 0.65 + n2 * 0.35;

  // Directional stretch and trailing wake driven by cursor velocity
  float speed = length(uVelocity);
  vec2 moveDir = speed > 0.0005 ? uVelocity / speed : vec2(0.0, 1.0);
  vec2 perpDir = vec2(-moveDir.y, moveDir.x);

  vec2 delta = p - mousePos;
  float along = dot(delta, moveDir);
  float across = dot(delta, perpDir);

  float stretch = clamp(uTrailStrength, 0.0, 1.0);
  float tailCompress = along < 0.0
    ? 1.0 / (1.0 + stretch * 1.55)
    : 1.0 + stretch * 0.16;
  float lateralSqueeze = 1.0 + stretch * 0.22;

  vec2 warpedDelta = vec2(along * tailCompress, across * lateralSqueeze);
  float primaryDist = length(warpedDelta);

  vec2 wakeCenter = mousePos - moveDir * (0.13 * stretch);
  float wakeDist = length(p - wakeCenter) + (0.065 - 0.028 * stretch);
  float liquidField = smin(primaryDist, wakeDist, 0.14 * max(stretch, 0.08));

  // Add paper-tooth micro grain along the mask edge so transition feels hand-drawn on paper
  float grainNoise = snoise(p * 32.0 + vec2(n1 * 1.8, n2 * 1.8));
  float strokeFeather = snoise(vec2((along + across) * 16.0, (across - along) * 38.0)) * 0.45 + grainNoise * 0.55;
  float distortedDist = liquidField - organicRipple * (0.04 + 0.02 * stretch) - strokeFeather * 0.016;

  float activeEase = smoothstep(0.0, 1.0, uPointerActive);
  float baseRadius = mix(0.0, 0.26, activeEase) + stretch * 0.055;
  float feather = 0.044 + stretch * 0.016;

  // GLSL ES requires edge0 < edge1 for well-defined smoothstep across all GPU drivers
  float mask = (1.0 - smoothstep(baseRadius - feather, baseRadius + feather, distortedDist)) * activeEase;

  vec2 coverUv = getCoverUv(vUv, uResolution, uImageResolution, vec2(0.5, 0.18));

  vec4 originalSample = texture2D(uTexture, coverUv);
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
  buffer: ArrayBuffer,
  width: number,
  height: number,
): THREE.DataTexture {
  const tex = new THREE.DataTexture(
    new Uint8ClampedArray(buffer),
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

/**
 * Interactive Colored Pencil Portrait Reveal rendered inside the split Hero frame.
 * - Keeps the original portrait 100% visible by default.
 * - Pre-bakes a one-time structure-preserving colored pencil illustration CanvasTexture.
 * - Smoothly reveals the hand-drawn treatment under the cursor with directional velocity trail,
 *   stays visible while cursor pauses inside the portrait, and fades back on pointer leave.
 */
export function ProLiquidBlob({
  src,
  sizes,
  portraitRef,
}: ProLiquidBlobProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const motionDisabled = useProMotionDisabled();
  const isFinePointer = useFinePointer();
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
      !isFinePointer ||
      webglFailed
    ) {
      return;
    }

    let disposed = false;
    let initialized = false;
    let inView = false;
    let texturesLoaded = false;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.OrthographicCamera | null = null;
    let geometry: THREE.PlaneGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let texture: THREE.Texture | null = null;
    let pencilTexture: THREE.DataTexture | null = null;
    let portraitImg: HTMLImageElement | null = null;
    let activeWorker: Worker | null = null;
    let sliceTimerId = 0;
    let bakeJobSeq = 0;
    let rafId = 0;

    const uMouse = new THREE.Vector2(0.5, 0.5);
    const uVelocity = new THREE.Vector2(0, 0);
    const uResolution = new THREE.Vector2(1, 1);
    const uImageRes = new THREE.Vector2(1, 1);

    let targetX = 0.5;
    let targetY = 0.5;
    let prevTargetX = 0.5;
    let prevTargetY = 0.5;
    let pointerInside = false;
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

    const renderSingleFrame = () => {
      if (!renderer || !scene || !camera || !texturesLoaded) return;
      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    };

    const tick = (now: number) => {
      rafId = 0;
      if (
        disposed ||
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

      material.uniforms.uTime.value = simTime;
      material.uniforms.uTrailStrength.value = trailStrength;
      material.uniforms.uPointerActive.value = pointerActive;

      renderSingleFrame();

      if (targetActive > 0 || pointerActive > 0.003 || trailStrength > 0.003) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        pointerActive = 0;
        trailStrength = 0;
        velX = 0;
        velY = 0;
        uVelocity.set(0, 0);
        material.uniforms.uTrailStrength.value = 0;
        material.uniforms.uPointerActive.value = 0;
        renderSingleFrame();
        lastTime = 0;
      }
    };

    const ensureLoop = () => {
      if (
        disposed ||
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
      if (!renderer || !container) return;
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
      renderer.setSize(width, height, false);
      uResolution.set(width, height);
      renderSingleFrame();
    };

    const initWebGL = () => {
      if (initialized || disposed) return;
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
            uResolution: { value: uResolution },
            uImageResolution: { value: uImageRes },
            uMouse: { value: uMouse },
            uVelocity: { value: uVelocity },
            uTime: { value: 0 },
            uTrailStrength: { value: 0 },
            uPointerActive: { value: 0 },
          },
        });

        const quad = new THREE.Mesh(geometry, material);
        scene.add(quad);
      } catch {
        setWebglFailed(true);
        return;
      }

      resizeRenderer();

      const img = new window.Image();
      let triedFallback = false;
      img.decoding = "async";

      const stopBakeJobs = () => {
        bakeJobSeq++;
        if (sliceTimerId !== 0) {
          window.clearTimeout(sliceTimerId);
          sliceTimerId = 0;
        }
        if (activeWorker) {
          activeWorker.onmessage = null;
          activeWorker.onerror = null;
          activeWorker.terminate();
          activeWorker = null;
        }
      };

      const applyBakedResult = (
        buffer: ArrayBuffer,
        w: number,
        h: number,
      ) => {
        if (disposed || !material || !texture) return;
        const bakedTex = createColoredPencilDataTexture(buffer, w, h);
        pencilTexture = bakedTex;

        uImageRes.set(w, h);
        material.uniforms.uTexture.value = texture;
        material.uniforms.uPencilTexture.value = pencilTexture;
        texturesLoaded = true;

        renderSingleFrame();
        setShaderReady(true);
        if (targetActive > 0) ensureLoop();
      };

      const runCooperativeMainThreadBake = (w: number, h: number) => {
        if (disposed) return;
        const imageData = extractImageDataOnTempCanvas(img, w, h);
        if (!imageData) {
          texture?.dispose();
          texture = null;
          setWebglFailed(true);
          return;
        }

        const jobId = bakeJobSeq;
        const ctx = createPencilBakeContext(imageData.data, w, h);
        let stage: 0 | 1 | 2 = 0;
        let row = 0;

        const stepSlice = () => {
          sliceTimerId = 0;
          if (disposed || jobId !== bakeJobSeq) return;

          const sliceStart = performance.now();
          while (!disposed && jobId === bakeJobSeq) {
            const rowStep = stage === 2 ? 4 : 16;
            const nextRow = Math.min(h, row + rowStep);
            if (stage === 0) {
              runLuminanceRows(ctx, row, nextRow);
            } else if (stage === 1) {
              runPencilPass1Rows(ctx, row, nextRow);
            } else {
              runPencilPass2Rows(ctx, row, nextRow);
            }

            row = nextRow;
            if (row >= h) {
              if (stage < 2) {
                stage = (stage + 1) as 0 | 1 | 2;
                row = 0;
              } else {
                const doneBuffer = ctx.src.buffer as ArrayBuffer;
                applyBakedResult(doneBuffer, w, h);
                return;
              }
            }

            if (performance.now() - sliceStart >= 6) {
              sliceTimerId = window.setTimeout(stepSlice, 0);
              return;
            }
          }
        };

        sliceTimerId = window.setTimeout(stepSlice, 0);
      };

      const startWorkerBufferBake = (
        worker: Worker,
        w: number,
        h: number,
        jobId: number,
      ): boolean => {
        const imageData = extractImageDataOnTempCanvas(img, w, h);
        if (!imageData) return false;
        const transferBuffer = imageData.data.buffer as ArrayBuffer;
        const req: PencilWorkerRequest = {
          jobId,
          kind: "buffer",
          buffer: transferBuffer,
          width: w,
          height: h,
        };
        worker.postMessage(req, [transferBuffer]);
        return true;
      };

      img.onload = () => {
        if (disposed || !material) return;
        stopBakeJobs();

        const width = img.naturalWidth || img.width;
        const height = img.naturalHeight || img.height;
        if (width <= 0 || height <= 0) {
          setWebglFailed(true);
          return;
        }

        // Assign immediately so cleanup disposes baseTex even if unmounted mid-worker
        texture?.dispose();
        const baseTex = new THREE.Texture(img);
        baseTex.colorSpace = THREE.NoColorSpace;
        baseTex.wrapS = THREE.ClampToEdgeWrapping;
        baseTex.wrapT = THREE.ClampToEdgeWrapping;
        baseTex.minFilter = THREE.LinearFilter;
        baseTex.magFilter = THREE.LinearFilter;
        baseTex.generateMipmaps = false;
        baseTex.needsUpdate = true;
        texture = baseTex;

        const jobId = ++bakeJobSeq;

        if (typeof Worker !== "undefined") {
          let worker: Worker;
          try {
            worker = new Worker(
              new URL("./colored-pencil.worker.ts", import.meta.url),
              { type: "module" },
            );
          } catch {
            runCooperativeMainThreadBake(width, height);
            return;
          }

          activeWorker = worker;
          let triedBitmap = false;

          const fallbackToSlices = () => {
            if (activeWorker === worker) {
              worker.onmessage = null;
              worker.onerror = null;
              worker.terminate();
              activeWorker = null;
            }
            if (!disposed && jobId === bakeJobSeq) {
              runCooperativeMainThreadBake(width, height);
            }
          };

          worker.onmessage = (event: MessageEvent<PencilWorkerResponse>) => {
            const data = event.data;
            if (disposed || jobId !== bakeJobSeq || data.jobId !== jobId) {
              return;
            }

            if (data.ok) {
              worker.onmessage = null;
              worker.onerror = null;
              worker.terminate();
              if (activeWorker === worker) activeWorker = null;
              applyBakedResult(data.buffer, data.width, data.height);
              return;
            }

            // If OffscreenCanvas/bitmap path returned ok:false, retry once using transferable pixel buffer in Worker
            if (triedBitmap) {
              triedBitmap = false;
              if (startWorkerBufferBake(worker, width, height, jobId)) {
                return;
              }
            }

            fallbackToSlices();
          };

          worker.onerror = () => {
            if (disposed || jobId !== bakeJobSeq) return;
            fallbackToSlices();
          };

          const supportsOffscreenBitmap =
            typeof OffscreenCanvas !== "undefined" &&
            typeof createImageBitmap === "function";

          if (supportsOffscreenBitmap) {
            triedBitmap = true;
            createImageBitmap(img)
              .then((bitmap) => {
                if (disposed || jobId !== bakeJobSeq || activeWorker !== worker) {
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
                worker.postMessage(req, [bitmap]);
              })
              .catch(() => {
                if (disposed || jobId !== bakeJobSeq || activeWorker !== worker) {
                  return;
                }
                triedBitmap = false;
                if (!startWorkerBufferBake(worker, width, height, jobId)) {
                  fallbackToSlices();
                }
              });
            return;
          }

          if (!startWorkerBufferBake(worker, width, height, jobId)) {
            fallbackToSlices();
          }
          return;
        }

        runCooperativeMainThreadBake(width, height);
      };

      img.onerror = () => {
        if (disposed) return;
        if (!triedFallback) {
          triedFallback = true;
          img.src = src;
          return;
        }
        setWebglFailed(true);
      };

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const targetW = Math.max(
        390,
        Math.round((uResolution.x || container.clientWidth || 440) * dpr),
      );
      img.src = getOptimizedImageUrl(src, sizes, targetW);
      portraitImg = img;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !inView || document.hidden) {
        return;
      }
      if (!initialized) initWebGL();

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

    const handlePointerLeave = () => {
      pointerInside = false;
      if (targetActive !== 0) {
        targetActive = 0;
        ensureLoop();
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      stopLoop();
      setShaderReady(false);
      setWebglFailed(true);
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
            if (!initialized) initWebGL();
            else if (texturesLoaded) renderSingleFrame();
          } else {
            pointerInside = false;
            targetActive = 0;
            stopLoop();
          }
        },
        { threshold: 0.01 },
      );
      io.observe(interactionEl);
    } else {
      inView = true;
      initWebGL();
    }

    const handleVisibilityPause = () => {
      if (document.hidden) {
        pointerInside = false;
        targetActive = 0;
        stopLoop();
      } else if (texturesLoaded && inView) {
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
    interactionEl.addEventListener("pointercancel", handlePointerLeave, {
      passive: true,
    });
    document.addEventListener("visibilitychange", handleVisibilityPause);
    canvas.addEventListener("webglcontextlost", handleContextLost);

    return () => {
      disposed = true;
      bakeJobSeq++;
      stopLoop();
      if (sliceTimerId !== 0) {
        window.clearTimeout(sliceTimerId);
        sliceTimerId = 0;
      }
      if (activeWorker) {
        activeWorker.onmessage = null;
        activeWorker.onerror = null;
        activeWorker.terminate();
        activeWorker = null;
      }
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener("resize", resizeRenderer);
      interactionEl.removeEventListener("pointerenter", handlePointerMove);
      interactionEl.removeEventListener("pointermove", handlePointerMove);
      interactionEl.removeEventListener("pointerleave", handlePointerLeave);
      interactionEl.removeEventListener("pointercancel", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibilityPause);
      canvas.removeEventListener("webglcontextlost", handleContextLost);

      if (portraitImg) {
        portraitImg.onload = null;
        portraitImg.onerror = null;
      }

      texture?.dispose();
      if (pencilTexture) {
        pencilTexture.dispose();
        (pencilTexture.image as { data: Uint8ClampedArray | null }).data = null;
      }
      geometry?.dispose();
      material?.dispose();
      renderer?.dispose();
    };
  }, [isFinePointer, motionDisabled, portraitRef, sizes, src, webglFailed]);

  if (!isFinePointer || motionDisabled || webglFailed) {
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
