"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import {
  createRpgFluidSim,
  DYE_DISSIPATION_RATE,
  type RpgFluidSim,
} from "@/components/rpg/about/rpg-fluid-sim";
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

const VERTEX_SHADER = /* glsl */ `
uniform float uAspect;
uniform vec4 uCoverTransform;

varying vec2 vUv;
varying vec2 vPos;
varying vec2 vCoverUv;

void main() {
  vUv = uv;
  vPos = vec2(uv.x * uAspect, uv.y);
  vCoverUv = uv * uCoverTransform.xy + uCoverTransform.zw;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const NOISE_GLSL = /* glsl */ `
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
`;

const FLUID_COMPOSITE_SHADER = /* glsl */ `
precision highp float;

uniform sampler2D uBaseTexture;
uniform sampler2D uPixelTexture;
uniform sampler2D uDyeTexture;
uniform sampler2D uVelocityTexture;
uniform float uAspect;
uniform float uSimEnergy;
uniform float uRadiusScale;
uniform vec2 uPointerVel;
uniform vec4 uNoiseShift;
uniform vec4 uRipple;

varying vec2 vUv;
varying vec2 vPos;
varying vec2 vCoverUv;

${NOISE_GLSL}

void main() {
  vec2 coverUv = clamp(vCoverUv, vec2(0.001), vec2(0.999));

  if (uSimEnergy <= 0.002) {
    vec4 baseSample = texture2D(uBaseTexture, coverUv);
    gl_FragColor = vec4(clamp(baseSample.rgb, 0.0, 1.0), baseSample.a);
    return;
  }

  float dye = texture2D(uDyeTexture, vUv).r;
  vec2 vel = texture2D(uVelocityTexture, vUv).xy;
  float speed = length(vel);

  // Metaball-like neighborhood bridge so adjacent reveal areas merge organically
  vec2 bridgeOffset = vec2(0.012);
  float dyeBridge = 0.25 * (
    texture2D(uDyeTexture, clamp(vUv - vec2(bridgeOffset.x, 0.0), vec2(0.001), vec2(0.999))).r +
    texture2D(uDyeTexture, clamp(vUv + vec2(bridgeOffset.x, 0.0), vec2(0.001), vec2(0.999))).r +
    texture2D(uDyeTexture, clamp(vUv - vec2(0.0, bridgeOffset.y), vec2(0.001), vec2(0.999))).r +
    texture2D(uDyeTexture, clamp(vUv + vec2(0.0, bridgeOffset.y), vec2(0.001), vec2(0.999))).r
  );
  float connectedDye = dye + max(0.0, dyeBridge - dye) * 0.42;

  if (connectedDye <= 0.003 && speed <= 0.01) {
    vec4 baseSample = texture2D(uBaseTexture, coverUv);
    gl_FragColor = vec4(clamp(baseSample.rgb, 0.0, 1.0), baseSample.a);
    return;
  }

  // Velocity-modulated organic contour along the connected fluid boundary
  float edgeBand = smoothstep(0.02, 0.18, connectedDye) * (1.0 - smoothstep(0.34, 0.72, connectedDye));
  float noiseFreqScale = mix(1.0, 1.0 / max(uRadiusScale, 0.35), 0.45);
  float ptrSpeed = length(uPointerVel);
  vec2 ptrDir = ptrSpeed > 0.001 ? uPointerVel / ptrSpeed : vec2(0.0, 1.0);
  vec2 velDir = speed > 0.001 ? vel / speed : ptrDir;
  vec2 flowDir = normalize(mix(ptrDir, velDir, clamp(speed * 0.35, 0.0, 1.0)) + vec2(0.0001));
  vec2 flowPerp = vec2(-flowDir.y, flowDir.x);

  float flowIntensity = clamp(ptrSpeed * 0.42 + speed * 0.14, 0.0, 1.0);
  float alongFlow = dot(vPos, flowDir);
  float acrossFlow = dot(vPos, flowPerp);

  float n1 = snoise(vPos * (3.6 * noiseFreqScale) + uNoiseShift.xy);
  float n2 = snoise(
    vec2(alongFlow * (4.4 * noiseFreqScale), acrossFlow * (6.2 * noiseFreqScale)) -
    uNoiseShift.zw +
    vel * 0.18
  );
  float contourAmp = 0.045 + 0.028 * flowIntensity + clamp(speed * 0.005, 0.0, 0.024);
  float contourNoise = (n1 * 0.6 + n2 * 0.4) * contourAmp;

  // Interaction-driven organic liquid ripple following flow & existing noise
  float rippleAmp = uRipple.w;
  float wavePulse = 0.0;
  vec2 rippleDir = vec2(0.0);
  if (rippleAmp > 0.004) {
    vec2 rVec = vec2((vUv.x - uRipple.x) * uAspect, vUv.y - uRipple.y);
    float rLen = length(rVec);
    rippleDir = rLen > 0.0001 ? rVec / rLen : flowDir;
    float rDist = rLen + n1 * 0.022 - dot(rippleDir, flowDir) * (0.018 * flowIntensity);
    float waveRadius = uRipple.z * 0.34 * max(uRadiusScale, 0.35);
    float ringDist = rDist - waveRadius;
    float ringEnv = exp(-(ringDist * ringDist) / 0.0014) * rippleAmp;
    wavePulse = sin(ringDist * 42.0) * ringEnv;
  }

  float energyFade = smoothstep(0.002, 0.12, uSimEnergy);
  float mask = smoothstep(0.10, 0.42, connectedDye + (contourNoise + wavePulse * 0.026) * edgeBand) * energyFade;

  // Velocity-driven liquid surface refraction: follows fluid flow, pointer direction,
  // organic contour, and ripple waves; center stays relatively stable while meniscus bends
  vec2 refractDir = normalize(
    mix(velDir, flowDir, 0.42) +
    flowPerp * (n2 * 0.32 + contourNoise * 1.4) +
    vec2(0.0001)
  );
  float refractStrength =
    clamp(speed * 0.0032 + ptrSpeed * 0.0020, 0.0, 0.0165 * uRadiusScale) *
    (0.12 + 0.88 * edgeBand) *
    energyFade;
  vec2 rippleRefract =
    rippleDir * (wavePulse * 0.0052 * uRadiusScale * (0.35 + 0.65 * edgeBand) * energyFade);
  vec2 refractOffset = refractDir * refractStrength;
  vec2 baseUv = clamp(
    coverUv - refractOffset * (1.0 - mask * 0.45) + rippleRefract,
    vec2(0.001),
    vec2(0.999)
  );
  vec2 pixelUv = clamp(
    coverUv + refractOffset * 0.62 + rippleRefract * 0.6,
    vec2(0.001),
    vec2(0.999)
  );

  vec4 baseSample = texture2D(uBaseTexture, baseUv);
  if (mask <= 0.0) {
    gl_FragColor = vec4(clamp(baseSample.rgb, 0.0, 1.0), baseSample.a);
    return;
  }

  vec4 pixelSample = texture2D(uPixelTexture, pixelUv);
  vec3 finalColor = mix(baseSample.rgb, pixelSample.rgb, mask);
  float finalAlpha = mix(baseSample.a, pixelSample.a, mask);

  gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), finalAlpha);
}
`;

// Analytical SDF fallback when HalfFloat FBOs are unsupported
const FALLBACK_SDF_SHADER = /* glsl */ `
precision highp float;

uniform sampler2D uBaseTexture;
uniform sampler2D uPixelTexture;
uniform vec2 uMousePos;
uniform vec2 uMoveDir;
uniform vec4 uWarpParams;
uniform vec4 uWakeParams;
uniform vec4 uBlobParams;
uniform vec4 uNoiseShift;
uniform float uAspect;
uniform float uRadiusScale;
uniform vec4 uRipple;

varying vec2 vUv;
varying vec2 vPos;
varying vec2 vCoverUv;

${NOISE_GLSL}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

void main() {
  vec2 coverUv = clamp(vCoverUv, vec2(0.001), vec2(0.999));
  vec4 baseSample = texture2D(uBaseTexture, coverUv);

  float activeEase = uBlobParams.x;
  if (activeEase <= 0.0001) {
    gl_FragColor = vec4(clamp(baseSample.rgb, 0.0, 1.0), baseSample.a);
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

  if (liquidField >= uWakeParams.w) {
    gl_FragColor = vec4(clamp(baseSample.rgb, 0.0, 1.0), baseSample.a);
    return;
  }

  vec2 noiseCoord = vPos * 3.1 + uNoiseShift.xy;
  float n1 = snoise(noiseCoord);
  float n2 = snoise(noiseCoord * 1.9 - uNoiseShift.zw);
  float organicRipple = n1 * 0.65 + n2 * 0.35;

  float grainNoise = snoise(vPos * 32.0 + vec2(n1 * 1.8, n2 * 1.8));
  float strokeFeather =
    snoise(vec2((along + across) * 16.0, (across - along) * 38.0)) * 0.45 +
    grainNoise * 0.55;
  float rippleWave = 0.0;
  if (uRipple.w > 0.004) {
    vec2 rVec = vec2((vUv.x - uRipple.x) * uAspect, vUv.y - uRipple.y);
    float rDist = length(rVec) + n1 * 0.018;
    float waveRadius = uRipple.z * 0.34 * max(uRadiusScale, 0.35);
    float ringDist = rDist - waveRadius;
    rippleWave = sin(ringDist * 40.0) * exp(-(ringDist * ringDist) / 0.0014) * uRipple.w;
  }

  float distortedDist =
    liquidField - organicRipple * uBlobParams.w - strokeFeather * (0.016 * uRadiusScale) - rippleWave * (0.018 * uRadiusScale);

  float mask =
    (1.0 - smoothstep(uBlobParams.y, uBlobParams.z, distortedDist)) * activeEase;

  if (mask <= 0.0) {
    gl_FragColor = vec4(clamp(baseSample.rgb, 0.0, 1.0), baseSample.a);
    return;
  }

  // Lightweight velocity & ripple refraction consistent with WebGL composite shader
  float sdfEdgeBand = clamp(mask * (1.0 - mask) * 4.0, 0.0, 1.0);
  vec2 sdfFlowDir = normalize(uMoveDir + perpDir * (organicRipple * 0.3) + vec2(0.0001));
  float sdfRefractStrength = (0.0075 * uRadiusScale) * (0.15 + 0.85 * sdfEdgeBand) * activeEase;
  vec2 sdfRippleDir = normalize(delta + vec2(0.0001));
  vec2 sdfRippleOffset = sdfRippleDir * (rippleWave * 0.0045 * uRadiusScale * activeEase);
  vec2 baseUv = clamp(
    coverUv - sdfFlowDir * sdfRefractStrength * (1.0 - mask * 0.45) + sdfRippleOffset,
    vec2(0.001),
    vec2(0.999)
  );
  vec2 pixelUv = clamp(
    coverUv + sdfFlowDir * sdfRefractStrength * 0.65 + sdfRippleOffset * 0.6,
    vec2(0.001),
    vec2(0.999)
  );
  baseSample = texture2D(uBaseTexture, baseUv);
  vec4 pixelSample = texture2D(uPixelTexture, pixelUv);
  vec3 finalColor = mix(baseSample.rgb, pixelSample.rgb, mask);
  float finalAlpha = mix(baseSample.a, pixelSample.a, mask);

  gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), finalAlpha);
}
`;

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