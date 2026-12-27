export interface PencilBakeContext {
  src: Uint8ClampedArray;
  width: number;
  height: number;
  total: number;
  scale: number;
  smoothR: number;
  clarityR: number;
  fineGradStep: number;
  broadGradStep: number;
  lum: Float32Array;
  localRelief: Float32Array;
  softR: Float32Array;
  softG: Float32Array;
  softB: Float32Array;
  fallbackCos: number;
  fallbackSin: number;
}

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
 * Allocates reusable typed working buffers once per portrait bake job.
 * Shared across Web Worker execution and time-sliced main-thread fallback.
 */
export function createPencilBakeContext(
  src: Uint8ClampedArray,
  width: number,
  height: number,
): PencilBakeContext {
  const total = width * height;
  // Normalize stroke & grain pitch to CSS display width (~420px portrait) so pencil marks survive HiDPI downsampling
  const scale = Math.max(1, width / 420);

  return {
    src,
    width,
    height,
    total,
    scale,
    smoothR: Math.max(1, Math.round(0.9 * scale)),
    clarityR: Math.max(2, Math.round(2.8 * scale)),
    fineGradStep: Math.max(1, Math.round(1.1 * scale)),
    broadGradStep: Math.max(2, Math.round(2.4 * scale)),
    lum: new Float32Array(total),
    localRelief: new Float32Array(total),
    softR: new Float32Array(total),
    softG: new Float32Array(total),
    softB: new Float32Array(total),
    fallbackCos: Math.cos(0.663),
    fallbackSin: Math.sin(0.663),
  };
}

export function runLuminanceRows(
  ctx: PencilBakeContext,
  yStart: number,
  yEnd: number,
): void {
  const { src, width, lum } = ctx;
  for (let y = yStart; y < yEnd; y++) {
    const rowStart = y * width;
    for (let x = 0; x < width; x++) {
      const idx = rowStart + x;
      const p = idx * 4;
      lum[idx] =
        (0.2126 * src[p] + 0.7152 * src[p + 1] + 0.0722 * src[p + 2]) / 255;
    }
  }
}

/**
 * Pass 1: Light edge-preserving denoise + local tonal relief capture for eyes, hair & collar clarity.
 */
export function runPencilPass1Rows(
  ctx: PencilBakeContext,
  yStart: number,
  yEnd: number,
): void {
  const {
    src,
    width,
    height,
    smoothR,
    clarityR,
    lum,
    localRelief,
    softR,
    softG,
    softB,
  } = ctx;

  for (let y = yStart; y < yEnd; y++) {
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
}

/**
 * Pass 2: Bold directional pencil strokes, multi-angle hatching, woven paper tooth,
 * three-zone color contrast grading & warm umber contours written in-place to `ctx.src`.
 */
export function runPencilPass2Rows(
  ctx: PencilBakeContext,
  yStart: number,
  yEnd: number,
): void {
  const {
    src,
    width,
    height,
    scale,
    fineGradStep,
    broadGradStep,
    lum,
    localRelief,
    softR,
    softG,
    softB,
    fallbackCos,
    fallbackSin,
  } = ctx;

  for (let y = yStart; y < yEnd; y++) {
    const sy = y / scale;

    for (let x = 0; x < width; x++) {
      const sx = x / scale;
      const idx = y * width + x;
      const p = idx * 4;

      const gFine = sampleLuminanceGrad(lum, width, height, x, y, fineGradStep);
      const gBroad = sampleLuminanceGrad(
        lum,
        width,
        height,
        x,
        y,
        broadGradStep,
      );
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
      const strokeLead = Math.tanh(
        (ridgeMain * 0.72 + strokeMaskMain * 1.15) * 1.65,
      );

      const ridgeFine = Math.sin((perp + jitter * 0.7) * 3.6 + 1.9);
      const strokeFine = Math.tanh(
        (ridgeFine * 0.55 +
          (smoothNoise2D(proj * 0.055 + 21.1, perp * 0.78) - 0.5) * 1.2) *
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
        (hatchWave2 * 0.65 +
          (smoothNoise2D(c2x * 0.045 + 31.4, c2y * 0.32) - 0.5)) *
          1.7,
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
}

export function bakeColoredPencilPixels(
  src: Uint8ClampedArray,
  width: number,
  height: number,
): Uint8ClampedArray {
  const ctx = createPencilBakeContext(src, width, height);
  runLuminanceRows(ctx, 0, height);
  runPencilPass1Rows(ctx, 0, height);
  runPencilPass2Rows(ctx, 0, height);
  return ctx.src;
}
