"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { useProMotionDisabled } from "@/components/professional/motion/pro-motion";
import { useDocumentVisible } from "@/lib/motion/global-motion";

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

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);

  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function sampleLuminanceGrad(
  lum: Float32Array,
  width: number,
  height: number,
  x: number,
  y: number,
  step: number,
): { gx: number; gy: number; grad: number } {
  const xLt = x >= step ? x - step : 0;
  const xRt = x + step < width ? x + step : width - 1;
  const yUp = y >= step ? y - step : 0;
  const yDn = y + step < height ? y + step : height - 1;

  const tl = lum[yUp * width + xLt];
  const tc = lum[yUp * width + x];
  const tr = lum[yUp * width + xRt];
  const ml = lum[y * width + xLt];
  const mr = lum[y * width + xRt];
  const bl = lum[yDn * width + xLt];
  const bc = lum[yDn * width + x];
  const br = lum[yDn * width + xRt];

  const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
  const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
  return { gx, gy, grad: Math.hypot(gx, gy) };
}

/**
 * Generates a one-time bold hand-drawn colored-pencil derivative texture:
 * - Light edge-preserving smoothing tames sensor noise while keeping fine strokes & features crisp.
 * - Multi-scale Sobel tangents steer bold, elongated pencil strokes along hair, jawline, glasses & collar.
 * - Dual-angle cross-hatching carves rich shading into shadows & midtones while leaving highlights clean.
 * - Organic cold-press paper fibers show naturally between pigment strokes, paired with warm umber contours.
 */
function createColoredPencilTexture(
  img: HTMLImageElement,
): { texture: THREE.CanvasTexture; canvas: HTMLCanvasElement } | null {
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (width <= 0 || height <= 0) return null;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    canvas.width = 0;
    canvas.height = 0;
    return null;
  }

  ctx.drawImage(img, 0, 0, width, height);

  let imageData: ImageData;
  try {
    imageData = ctx.getImageData(0, 0, width, height);
  } catch {
    canvas.width = 0;
    canvas.height = 0;
    return null;
  }

  const src = imageData.data;
  const total = width * height;
  // Normalize stroke & grain pitch to CSS display width (~420px portrait) so pencil marks survive HiDPI downsampling
  const scale = Math.max(1, width / 420);
  const smoothR = Math.max(1, Math.round(0.9 * scale));
  const clarityR = Math.max(2, Math.round(2.8 * scale));
  const fineGradStep = Math.max(1, Math.round(1.1 * scale));
  const broadGradStep = Math.max(2, Math.round(2.4 * scale));

  const lum = new Float32Array(total);
  const localRelief = new Float32Array(total);
  const softR = new Float32Array(total);
  const softG = new Float32Array(total);
  const softB = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    lum[i] = (0.2126 * src[p] + 0.7152 * src[p + 1] + 0.0722 * src[p + 2]) / 255;
  }

  // Pass 1: Light edge-preserving denoise + local tonal relief capture for eyes, hair & collar clarity
  for (let y = 0; y < height; y++) {
    const y1m = y >= smoothR ? y - smoothR : 0;
    const y1p = y + smoothR < height ? y + smoothR : height - 1;
    const ycm = y >= clarityR ? y - clarityR : 0;
    const ycp = y + clarityR < height ? y + clarityR : height - 1;

    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const p0 = idx * 4;
      const l0 = lum[idx];

      const x1m = x >= smoothR ? x - smoothR : 0;
      const x1p = x + smoothR < width ? x + smoothR : width - 1;
      const xcm = x >= clarityR ? x - clarityR : 0;
      const xcp = x + clarityR < width ? x + clarityR : width - 1;

      let wSum = 1.0;
      let rAcc = src[p0];
      let gAcc = src[p0 + 1];
      let bAcc = src[p0 + 2];

      const neighbors = [
        y1m * width + x1m,
        y1m * width + x1p,
        y1p * width + x1m,
        y1p * width + x1p,
        y1m * width + x,
        y1p * width + x,
        y * width + x1m,
        y * width + x1p,
      ];

      for (let k = 0; k < 8; k++) {
        const nIdx = neighbors[k];
        const dl = lum[nIdx] - l0;
        const w = Math.exp(-(dl * dl) * 78.0) * 0.42;
        const np = nIdx * 4;
        rAcc += src[np] * w;
        gAcc += src[np + 1] * w;
        bAcc += src[np + 2] * w;
        wSum += w;
      }

      softR[idx] = rAcc / wSum;
      softG[idx] = gAcc / wSum;
      softB[idx] = bAcc / wSum;

      const broadAvg =
        (lum[ycm * width + xcm] +
          lum[ycm * width + xcp] +
          lum[ycp * width + xcm] +
          lum[ycp * width + xcp]) *
        0.25;
      localRelief[idx] = Math.max(-0.16, Math.min(0.16, l0 - broadAvg));
    }
  }

  // Fallback natural 38-degree hand-sketch angle for low-gradient smooth regions
  const fallbackCos = Math.cos(0.663);
  const fallbackSin = Math.sin(0.663);

  // Pass 2: Bold directional pencil strokes, multi-angle hatching, woven paper tooth & warm umber contours
  for (let y = 0; y < height; y++) {
    const sy = y / scale;

    for (let x = 0; x < width; x++) {
      const sx = x / scale;
      const idx = y * width + x;
      const p = idx * 4;

      const gFine = sampleLuminanceGrad(lum, width, height, x, y, fineGradStep);
      const gBroad = sampleLuminanceGrad(lum, width, height, x, y, broadGradStep);
      const gx = gFine.gx * 0.55 + gBroad.gx * 0.45;
      const gy = gFine.gy * 0.55 + gBroad.gy * 0.45;
      const grad = Math.max(gFine.grad, gBroad.grad * 0.92);

      // Structure tangent flows perpendicular to luminance gradient along hair, jawline, and collar
      let tx = fallbackCos;
      let ty = fallbackSin;
      if (grad > 0.03) {
        const edgeMix = Math.min(1, (grad - 0.03) * 4.5);
        const rawTx = -gy / grad;
        const rawTy = gx / grad;
        const dotFallback = rawTx * fallbackCos + rawTy * fallbackSin;
        const sign = dotFallback < 0 ? -1 : 1;
        tx = lerp(fallbackCos, rawTx * sign, edgeMix);
        ty = lerp(fallbackSin, rawTy * sign, edgeMix);
        const tLen = Math.hypot(tx, ty) || 1;
        tx /= tLen;
        ty /= tLen;
      }

      const lVal = lum[idx];
      const proj = sx * tx + sy * ty;
      const perp = -sx * ty + sy * tx;

      // Bold elongated directional pencil strokes with organic hand-drawn pressure & streak ridges
      const jitter = (smoothNoise2D(proj * 0.07, perp * 0.14) - 0.5) * 1.4;
      const ridgeMain = Math.sin(
        (perp + jitter) * 2.15 + smoothNoise2D(proj * 0.04, perp * 0.28) * 1.8,
      );
      const strokeMaskMain = smoothNoise2D(proj * 0.035 + 5.2, perp * 0.42) - 0.5;
      const strokeLead = Math.tanh((ridgeMain * 0.72 + strokeMaskMain * 1.15) * 1.65);

      const ridgeFine = Math.sin((perp + jitter * 0.7) * 3.6 + 1.9);
      const strokeFine = Math.tanh(
        (ridgeFine * 0.55 + (smoothNoise2D(proj * 0.055 + 21.1, perp * 0.78) - 0.5) * 1.2) *
          1.5,
      );
      const primaryStroke = strokeLead * 0.68 + strokeFine * 0.32;

      // Dual-angle shadow & midtone cross-hatching (+43 deg primary hatch, -37 deg deep hatch)
      const c1x = sx * 0.73 - sy * 0.68;
      const c1y = sx * 0.68 + sy * 0.73;
      const hatchWave1 = Math.sin(
        (c1y + (smoothNoise2D(c1x * 0.06, c1y * 0.12) - 0.5) * 1.1) * 1.85,
      );
      const hatchMod1 = smoothNoise2D(c1x * 0.04 + 13.7, c1y * 0.28) - 0.5;
      const crossHatch1 = Math.tanh((hatchWave1 * 0.7 + hatchMod1 * 1.1) * 1.8);

      const c2x = sx * 0.8 + sy * 0.6;
      const c2y = -sx * 0.6 + sy * 0.8;
      const hatchWave2 = Math.sin(
        (c2y + (smoothNoise2D(c2x * 0.06, c2y * 0.12) - 0.5) * 1.0) * 2.25,
      );
      const crossHatch2 = Math.tanh(
        (hatchWave2 * 0.65 + (smoothNoise2D(c2x * 0.045 + 31.4, c2y * 0.32) - 0.5)) * 1.7,
      );

      // Organic cold-press cotton sketchbook paper fibers (softly warped, not sandy)
      const toothWarpX =
        sx * 0.42 + (smoothNoise2D(sx * 0.18, sy * 0.18) - 0.5) * 0.9;
      const toothWarpY =
        sy * 0.42 + (smoothNoise2D(sx * 0.18 + 8.3, sy * 0.18 + 4.1) - 0.5) * 0.9;
      const paperCoarse = smoothNoise2D(toothWarpX * 0.75, toothWarpY * 0.75) - 0.5;
      const paperFiberA =
        smoothNoise2D(sx * 0.95 + sy * 0.32, sy * 0.95 - sx * 0.32) - 0.5;
      const paperFiberB =
        smoothNoise2D(sx * 0.28 - sy * 0.85 + 14.2, sy * 0.28 + sx * 0.85) - 0.5;
      const paperTooth = Math.tanh(
        (paperCoarse * 0.85 + paperFiberA * 0.55 + paperFiberB * 0.45) * 1.5,
      );

      const midtoneMask = smoothstep(0.91, 0.34, lVal);
      const shadowMask = smoothstep(0.68, 0.16, lVal);
      const deepShadowMask = smoothstep(0.42, 0.08, lVal);
      const subjectWeight = smoothstep(0.92, 0.72, lVal);

      // Sunlit warm cream cold-press paper highlight tone (clearly distinct from neutral digital white)
      const paperR = 246 + paperTooth * 18;
      const paperG = 235 + paperTooth * 17;
      const paperB = 211 + paperTooth * 15;

      let r = softR[idx];
      let g = softG[idx];
      let b = softB[idx];

      // Local unsharp tonal relief enhances eyelashes, eyebrows, glasses, hair locks & collar folds
      const reliefDelta = localRelief[idx] * (92 * subjectWeight);
      r += reliefDelta;
      g += reliefDelta * 0.96;
      b += reliefDelta * 0.9;

      // Luminance-aware S-curve tonal separation without highlight clipping or shadow crush
      const curLum = Math.max(
        0,
        Math.min(1, (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255),
      );
      const sContrast = (curLum - 0.52) * 0.26 * subjectWeight;
      const shadowDeepen = -deepShadowMask * 0.065;
      const targetLum = Math.max(
        0.06,
        Math.min(0.96, curLum + sContrast + shadowDeepen),
      );
      const lumRatio = curLum > 0.02 ? targetLum / curLum : 1.0;
      const safeRatio = Math.max(0.68, Math.min(1.24, lumRatio));
      r *= safeRatio;
      g *= safeRatio;
      b *= safeRatio;

      // Selective chromatic vibrance enriches muted pencil tones while keeping skin natural
      const maxCh = Math.max(r, g, b);
      const minCh = Math.min(r, g, b);
      const sat = maxCh > 1 ? (maxCh - minCh) / maxCh : 0;
      const selectiveVib = 1.0 + (0.72 - 0.34 * sat) * midtoneMask;
      const mean = (r + g + b) / 3;
      r = mean + (r - mean) * selectiveVib;
      g = mean + (g - mean) * selectiveVib;
      b = mean + (b - mean) * selectiveVib;

      // Three-zone pigment grading: deeper warm espresso/indigo shadows, balanced warm skin midtones
      const midOnly = midtoneMask * (1 - deepShadowMask);
      r += deepShadowMask * 8 - shadowMask * 3 + midOnly * 6;
      g += -deepShadowMask * 2 + midOnly * 2;
      b += deepShadowMask * 6 - midOnly * 5;

      // Preserve soft pencil floor so deep shadows stay rich rather than crushing to flat black
      const floorLift = smoothstep(0.18, 0.0, curLum);
      r = lerp(r, Math.max(r, 22), floorLift * 0.5);
      g = lerp(g, Math.max(g, 17), floorLift * 0.5);
      b = lerp(b, Math.max(b, 20), floorLift * 0.5);

      // Textured paper tooth shows selectively in valleys without diluting pigment richness
      const toothExpose = Math.max(
        0,
        0.28 - primaryStroke * 0.3 - paperTooth * 0.2 - deepShadowMask * 0.35,
      );
      const pigmentCover = lerp(
        0.98,
        0.58,
        toothExpose * smoothstep(0.18, 0.85, lVal),
      );
      r = lerp(paperR, r, pigmentCover);
      g = lerp(paperG, g, pigmentCover);
      b = lerp(paperB, b, pigmentCover);

      // Directional strokes & dual cross-hatching with warm/cool pigment modulation
      const toneDelta =
        primaryStroke * (16 + 34 * midtoneMask) +
        crossHatch1 * (30 * shadowMask) +
        crossHatch2 * (24 * deepShadowMask) +
        paperTooth * (12 + 8 * midtoneMask);

      r += toneDelta;
      g += toneDelta * (toneDelta >= 0 ? 0.96 : 1.01);
      b += toneDelta * (toneDelta >= 0 ? 0.88 : 1.04);

      // Highlight separation: warm cream sketchbook paper with delicate tooth & airy pencil wisps
      const highlightLift = smoothstep(0.84, 0.98, lVal);
      if (highlightLift > 0.01) {
        const airHatch = primaryStroke * 7;
        r = lerp(r, paperR + airHatch, highlightLift * 0.85);
        g = lerp(g, paperG + airHatch * 0.95, highlightLift * 0.85);
        b = lerp(b, paperB + airHatch * 0.84, highlightLift * 0.85);
      }

      // Crisp warm umber / graphite sketch contours following facial features, glasses, hair & collar
      const pressure = 0.68 + 0.52 * (0.5 + primaryStroke * 0.5);
      const contourStrength =
        smoothstep(0.055, 0.3, grad) * smoothstep(0.96, 0.14, lVal);
      if (contourStrength > 0.004) {
        const lineInk = Math.min(0.84, contourStrength * 0.74 * pressure);
        const sketchR = Math.max(28, r * 0.28 + 20);
        const sketchG = Math.max(21, g * 0.21 + 11);
        const sketchB = Math.max(20, b * 0.19 + 10);
        r = lerp(r, sketchR, lineInk);
        g = lerp(g, sketchG, lineInk);
        b = lerp(b, sketchB, lineInk);
      }

      src[p] = clampByte(r);
      src[p + 1] = clampByte(g);
      src[p + 2] = clampByte(b);
    }
  }

  ctx.putImageData(imageData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  return { texture, canvas };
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
  const docVisible = useDocumentVisible();
  const [shaderReady, setShaderReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const docVisibleRef = useRef(docVisible);
  useEffect(() => {
    docVisibleRef.current = docVisible;
  }, [docVisible]);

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

    const finePointerMq = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    );
    if (!finePointerMq.matches) return;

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
    let pencilTexture: THREE.CanvasTexture | null = null;
    let pencilCanvas: HTMLCanvasElement | null = null;
    let portraitImg: HTMLImageElement | null = null;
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
        !docVisibleRef.current ||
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
        !docVisibleRef.current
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

      img.onload = () => {
        if (disposed || !material) return;

        // Keep both textures in identical sRGB pass-through space (NoColorSpace)
        const baseTex = new THREE.Texture(img);
        baseTex.colorSpace = THREE.NoColorSpace;
        baseTex.wrapS = THREE.ClampToEdgeWrapping;
        baseTex.wrapT = THREE.ClampToEdgeWrapping;
        baseTex.minFilter = THREE.LinearFilter;
        baseTex.magFilter = THREE.LinearFilter;
        baseTex.generateMipmaps = false;
        baseTex.needsUpdate = true;

        const baked = createColoredPencilTexture(img);
        if (!baked) {
          baseTex.dispose();
          setWebglFailed(true);
          return;
        }

        texture = baseTex;
        pencilTexture = baked.texture;
        pencilCanvas = baked.canvas;

        uImageRes.set(img.naturalWidth || img.width, img.naturalHeight || img.height);
        material.uniforms.uTexture.value = texture;
        material.uniforms.uPencilTexture.value = pencilTexture;
        texturesLoaded = true;

        renderSingleFrame();
        setShaderReady(true);
        if (targetActive > 0) ensureLoop();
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
      if (event.pointerType !== "mouse" || !inView || !docVisibleRef.current) {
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
      stopLoop();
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
      pencilTexture?.dispose();
      if (pencilCanvas) {
        pencilCanvas.width = 0;
        pencilCanvas.height = 0;
      }
      geometry?.dispose();
      material?.dispose();
      renderer?.dispose();
    };
  }, [motionDisabled, portraitRef, sizes, src, webglFailed]);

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
