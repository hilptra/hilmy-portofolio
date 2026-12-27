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

const LUM_R = 0.2126 / 255;
const LUM_G = 0.7152 / 255;
const LUM_B = 0.0722 / 255;

const HASH_OFFSET = 1024;
const HASH_LEN = 2049;
const HASH_SIN_A = new Float64Array(HASH_LEN);
const HASH_COS_A = new Float64Array(HASH_LEN);
const HASH_SIN_B = new Float64Array(HASH_LEN);
const HASH_COS_B = new Float64Array(HASH_LEN);

for (let i = 0; i < HASH_LEN; i++) {
  const k = i - HASH_OFFSET;
  const a = k * 127.1;
  const b = k * 311.7;
  HASH_SIN_A[i] = Math.sin(a);
  HASH_COS_A[i] = Math.cos(a);
  HASH_SIN_B[i] = Math.sin(b);
  HASH_COS_B[i] = Math.cos(b);
}

const EXP_D2_MAX = 0.2;
const EXP_LUT_SIZE = 4096;
const EXP_LUT_SCALE = EXP_LUT_SIZE / EXP_D2_MAX;
const EXP_WEIGHT_LUT = new Float32Array(EXP_LUT_SIZE + 1);

for (let i = 0; i <= EXP_LUT_SIZE; i++) {
  const d2 = (i / EXP_LUT_SIZE) * EXP_D2_MAX;
  EXP_WEIGHT_LUT[i] = Math.exp(-d2 * 78.0) * 0.42;
}

const TANH_MAX = 6.0;
const TANH_SIZE = 4096;
const TANH_SCALE = TANH_SIZE / TANH_MAX;
const TANH_LUT = new Float32Array(TANH_SIZE + 1);

for (let i = 0; i <= TANH_SIZE; i++) {
  TANH_LUT[i] = Math.tanh((i / TANH_SIZE) * TANH_MAX);
}

function fastTanh(x: number): number {
  const ax = x < 0 ? -x : x;
  if (ax >= TANH_MAX) {
    return x < 0 ? -1 : 1;
  }
  const fIdx = ax * TANH_SCALE;
  const i0 = fIdx | 0;
  const t0 = TANH_LUT[i0];
  const val = t0 + (TANH_LUT[i0 + 1] - t0) * (fIdx - i0);
  return x < 0 ? -val : val;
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

  const i0 = ix + HASH_OFFSET;
  const j0 = iy + HASH_OFFSET;

  if (i0 >= 0 && i0 + 1 < HASH_LEN && j0 >= 0 && j0 + 1 < HASH_LEN) {
    const sa0 = HASH_SIN_A[i0];
    const ca0 = HASH_COS_A[i0];
    const sa1 = HASH_SIN_A[i0 + 1];
    const ca1 = HASH_COS_A[i0 + 1];
    const sb0 = HASH_SIN_B[j0];
    const cb0 = HASH_COS_B[j0];
    const sb1 = HASH_SIN_B[j0 + 1];
    const cb1 = HASH_COS_B[j0 + 1];

    const na = (sa0 * cb0 + ca0 * sb0) * 43758.5453123;
    const a = na - Math.floor(na);
    const nb = (sa1 * cb0 + ca1 * sb0) * 43758.5453123;
    const b = nb - Math.floor(nb);
    const nc = (sa0 * cb1 + ca0 * sb1) * 43758.5453123;
    const c = nc - Math.floor(nc);
    const nd = (sa1 * cb1 + ca1 * sb1) * 43758.5453123;
    const d = nd - Math.floor(nd);

    const ab = a + (b - a) * ux;
    const cd = c + (d - c) * ux;
    return ab + (cd - ab) * uy;
  }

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
      lum[idx] = LUM_R * src[p] + LUM_G * src[p + 1] + LUM_B * src[p + 2];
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
  const maxX = width - 1;
  const maxY = height - 1;

  for (let y = yStart; y < yEnd; y++) {
    const rowY = y * width;
    const row1m = (y >= smoothR ? y - smoothR : 0) * width;
    const row1p = (y + smoothR < height ? y + smoothR : maxY) * width;
    const rowCm = (y >= clarityR ? y - clarityR : 0) * width;
    const rowCp = (y + clarityR < height ? y + clarityR : maxY) * width;

    for (let x = 0; x < width; x++) {
      const idx = rowY + x;
      const p0 = idx * 4;
      const l0 = lum[idx];

      const x1m = x >= smoothR ? x - smoothR : 0;
      const x1p = x + smoothR < width ? x + smoothR : maxX;
      const xcm = x >= clarityR ? x - clarityR : 0;
      const xcp = x + clarityR < width ? x + clarityR : maxX;

      let wSum = 1.0;
      let rAcc = src[p0];
      let gAcc = src[p0 + 1];
      let bAcc = src[p0 + 2];

      let nIdx = row1m + x1m;
      let dl = lum[nIdx] - l0;
      let d2 = dl * dl;
      if (d2 < EXP_D2_MAX) {
        const fIdx = d2 * EXP_LUT_SCALE;
        const i0 = fIdx | 0;
        const w0 = EXP_WEIGHT_LUT[i0];
        const w = w0 + (EXP_WEIGHT_LUT[i0 + 1] - w0) * (fIdx - i0);
        const np = nIdx * 4;
        rAcc += src[np] * w;
        gAcc += src[np + 1] * w;
        bAcc += src[np + 2] * w;
        wSum += w;
      }

      nIdx = row1m + x1p;
      dl = lum[nIdx] - l0;
      d2 = dl * dl;
      if (d2 < EXP_D2_MAX) {
        const fIdx = d2 * EXP_LUT_SCALE;
        const i0 = fIdx | 0;
        const w0 = EXP_WEIGHT_LUT[i0];
        const w = w0 + (EXP_WEIGHT_LUT[i0 + 1] - w0) * (fIdx - i0);
        const np = nIdx * 4;
        rAcc += src[np] * w;
        gAcc += src[np + 1] * w;
        bAcc += src[np + 2] * w;
        wSum += w;
      }

      nIdx = row1p + x1m;
      dl = lum[nIdx] - l0;
      d2 = dl * dl;
      if (d2 < EXP_D2_MAX) {
        const fIdx = d2 * EXP_LUT_SCALE;
        const i0 = fIdx | 0;
        const w0 = EXP_WEIGHT_LUT[i0];
        const w = w0 + (EXP_WEIGHT_LUT[i0 + 1] - w0) * (fIdx - i0);
        const np = nIdx * 4;
        rAcc += src[np] * w;
        gAcc += src[np + 1] * w;
        bAcc += src[np + 2] * w;
        wSum += w;
      }

      nIdx = row1p + x1p;
      dl = lum[nIdx] - l0;
      d2 = dl * dl;
      if (d2 < EXP_D2_MAX) {
        const fIdx = d2 * EXP_LUT_SCALE;
        const i0 = fIdx | 0;
        const w0 = EXP_WEIGHT_LUT[i0];
        const w = w0 + (EXP_WEIGHT_LUT[i0 + 1] - w0) * (fIdx - i0);
        const np = nIdx * 4;
        rAcc += src[np] * w;
        gAcc += src[np + 1] * w;
        bAcc += src[np + 2] * w;
        wSum += w;
      }

      nIdx = row1m + x;
      dl = lum[nIdx] - l0;
      d2 = dl * dl;
      if (d2 < EXP_D2_MAX) {
        const fIdx = d2 * EXP_LUT_SCALE;
        const i0 = fIdx | 0;
        const w0 = EXP_WEIGHT_LUT[i0];
        const w = w0 + (EXP_WEIGHT_LUT[i0 + 1] - w0) * (fIdx - i0);
        const np = nIdx * 4;
        rAcc += src[np] * w;
        gAcc += src[np + 1] * w;
        bAcc += src[np + 2] * w;
        wSum += w;
      }

      nIdx = row1p + x;
      dl = lum[nIdx] - l0;
      d2 = dl * dl;
      if (d2 < EXP_D2_MAX) {
        const fIdx = d2 * EXP_LUT_SCALE;
        const i0 = fIdx | 0;
        const w0 = EXP_WEIGHT_LUT[i0];
        const w = w0 + (EXP_WEIGHT_LUT[i0 + 1] - w0) * (fIdx - i0);
        const np = nIdx * 4;
        rAcc += src[np] * w;
        gAcc += src[np + 1] * w;
        bAcc += src[np + 2] * w;
        wSum += w;
      }

      nIdx = rowY + x1m;
      dl = lum[nIdx] - l0;
      d2 = dl * dl;
      if (d2 < EXP_D2_MAX) {
        const fIdx = d2 * EXP_LUT_SCALE;
        const i0 = fIdx | 0;
        const w0 = EXP_WEIGHT_LUT[i0];
        const w = w0 + (EXP_WEIGHT_LUT[i0 + 1] - w0) * (fIdx - i0);
        const np = nIdx * 4;
        rAcc += src[np] * w;
        gAcc += src[np + 1] * w;
        bAcc += src[np + 2] * w;
        wSum += w;
      }

      nIdx = rowY + x1p;
      dl = lum[nIdx] - l0;
      d2 = dl * dl;
      if (d2 < EXP_D2_MAX) {
        const fIdx = d2 * EXP_LUT_SCALE;
        const i0 = fIdx | 0;
        const w0 = EXP_WEIGHT_LUT[i0];
        const w = w0 + (EXP_WEIGHT_LUT[i0 + 1] - w0) * (fIdx - i0);
        const np = nIdx * 4;
        rAcc += src[np] * w;
        gAcc += src[np + 1] * w;
        bAcc += src[np + 2] * w;
        wSum += w;
      }

      const invW = 1 / wSum;
      softR[idx] = rAcc * invW;
      softG[idx] = gAcc * invW;
      softB[idx] = bAcc * invW;

      const broadAvg =
        (lum[rowCm + xcm] +
          lum[rowCm + xcp] +
          lum[rowCp + xcm] +
          lum[rowCp + xcp]) *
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

  const maxX = width - 1;
  const maxY = height - 1;
  const invScale = 1 / scale;

  for (let y = yStart; y < yEnd; y++) {
    const sy = y * invScale;
    const rowY = y * width;
    const rowFUp = (y >= fineGradStep ? y - fineGradStep : 0) * width;
    const rowFDn = (y + fineGradStep < height ? y + fineGradStep : maxY) * width;
    const rowBUp = (y >= broadGradStep ? y - broadGradStep : 0) * width;
    const rowBDn = (y + broadGradStep < height ? y + broadGradStep : maxY) * width;

    const sy018 = sy * 0.18;
    const sy018Off = sy018 + 4.1;
    const sy042 = sy * 0.42;
    const sy032 = sy * 0.32;
    const sy095 = sy * 0.95;
    const sy085 = sy * 0.85;
    const sy028 = sy * 0.28;
    const sy068 = sy * 0.68;
    const sy073 = sy * 0.73;
    const sy060 = sy * 0.6;
    const sy080 = sy * 0.8;

    for (let x = 0; x < width; x++) {
      const sx = x * invScale;
      const idx = rowY + x;
      const p = idx * 4;

      // Inlined fine 3x3 Sobel luminance gradient
      const xFLt = x >= fineGradStep ? x - fineGradStep : 0;
      const xFRt = x + fineGradStep < width ? x + fineGradStep : maxX;
      const ftl = lum[rowFUp + xFLt];
      const ftc = lum[rowFUp + x];
      const ftr = lum[rowFUp + xFRt];
      const fml = lum[rowY + xFLt];
      const fmr = lum[rowY + xFRt];
      const fbl = lum[rowFDn + xFLt];
      const fbc = lum[rowFDn + x];
      const fbr = lum[rowFDn + xFRt];
      const fgx = -ftl + ftr - 2 * fml + 2 * fmr - fbl + fbr;
      const fgy = -ftl - 2 * ftc - ftr + fbl + 2 * fbc + fbr;
      const fgradSq = fgx * fgx + fgy * fgy;
      const fgrad = fgradSq === 0 ? 0 : Math.sqrt(fgradSq);

      // Inlined broad 3x3 Sobel luminance gradient
      const xBLt = x >= broadGradStep ? x - broadGradStep : 0;
      const xBRt = x + broadGradStep < width ? x + broadGradStep : maxX;
      const btl = lum[rowBUp + xBLt];
      const btc = lum[rowBUp + x];
      const btr = lum[rowBUp + xBRt];
      const bml = lum[rowY + xBLt];
      const bmr = lum[rowY + xBRt];
      const bbl = lum[rowBDn + xBLt];
      const bbc = lum[rowBDn + x];
      const bbr = lum[rowBDn + xBRt];
      const bgx = -btl + btr - 2 * bml + 2 * bmr - bbl + bbr;
      const bgy = -btl - 2 * btc - btr + bbl + 2 * bbc + bbr;
      const bgradSq = bgx * bgx + bgy * bgy;
      const bgrad = bgradSq === 0 ? 0 : Math.sqrt(bgradSq);

      const gx = fgx * 0.55 + bgx * 0.45;
      const gy = fgy * 0.55 + bgy * 0.45;
      const bgradWeighted = bgrad * 0.92;
      const grad = fgrad > bgradWeighted ? fgrad : bgradWeighted;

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
        const tLen = Math.sqrt(tx * tx + ty * ty) || 1;
        tx /= tLen;
        ty /= tLen;
      }

      const lVal = lum[idx];
      const midtoneMask = smoothstep(0.91, 0.34, lVal);
      const shadowMask = smoothstep(0.68, 0.16, lVal);
      const deepShadowMask = smoothstep(0.42, 0.08, lVal);
      const subjectWeight = smoothstep(0.92, 0.72, lVal);

      const proj = sx * tx + sy * ty;
      const perp = -sx * ty + sy * tx;

      // Bold elongated directional pencil strokes with organic hand-drawn pressure & streak ridges
      const jitter = (smoothNoise2D(proj * 0.07, perp * 0.14) - 0.5) * 1.4;
      const ridgeMain = Math.sin(
        (perp + jitter) * 2.15 + smoothNoise2D(proj * 0.04, perp * 0.28) * 1.8,
      );
      const strokeMaskMain = smoothNoise2D(proj * 0.035 + 5.2, perp * 0.42) - 0.5;
      const strokeLead = fastTanh(
        (ridgeMain * 0.72 + strokeMaskMain * 1.15) * 1.65,
      );

      const ridgeFine = Math.sin((perp + jitter * 0.7) * 3.6 + 1.9);
      const strokeFine = fastTanh(
        (ridgeFine * 0.55 +
          (smoothNoise2D(proj * 0.055 + 21.1, perp * 0.78) - 0.5) * 1.2) *
          1.5,
      );
      const primaryStroke = strokeLead * 0.68 + strokeFine * 0.32;

      // Dual-angle shadow & midtone cross-hatching (+43 deg primary hatch, -37 deg deep hatch)
      // Exact zero-mask guards skip wasted noise/trig evaluation on highlights and white background.
      let crossHatch1 = 0;
      if (shadowMask > 0) {
        const c1x = sx * 0.73 - sy068;
        const c1y = sx * 0.68 + sy073;
        const hatchWave1 = Math.sin(
          (c1y + (smoothNoise2D(c1x * 0.06, c1y * 0.12) - 0.5) * 1.1) * 1.85,
        );
        const hatchMod1 = smoothNoise2D(c1x * 0.04 + 13.7, c1y * 0.28) - 0.5;
        crossHatch1 = fastTanh((hatchWave1 * 0.7 + hatchMod1 * 1.1) * 1.8);
      }

      let crossHatch2 = 0;
      if (deepShadowMask > 0) {
        const c2x = sx * 0.8 + sy060;
        const c2y = -sx * 0.6 + sy080;
        const hatchWave2 = Math.sin(
          (c2y + (smoothNoise2D(c2x * 0.06, c2y * 0.12) - 0.5) * 1.0) * 2.25,
        );
        crossHatch2 = fastTanh(
          (hatchWave2 * 0.65 +
            (smoothNoise2D(c2x * 0.045 + 31.4, c2y * 0.32) - 0.5)) *
            1.7,
        );
      }

      // Organic cold-press cotton sketchbook paper fibers (softly warped, not sandy)
      const sx018 = sx * 0.18;
      const toothWarpX =
        sx * 0.42 + (smoothNoise2D(sx018, sy018) - 0.5) * 0.9;
      const toothWarpY =
        sy042 + (smoothNoise2D(sx018 + 8.3, sy018Off) - 0.5) * 0.9;
      const paperCoarse = smoothNoise2D(toothWarpX * 0.75, toothWarpY * 0.75) - 0.5;
      const paperFiberA =
        smoothNoise2D(sx * 0.95 + sy032, sy095 - sx * 0.32) - 0.5;
      const paperFiberB =
        smoothNoise2D(sx * 0.28 - sy085 + 14.2, sy028 + sx * 0.85) - 0.5;
      const paperTooth = fastTanh(
        (paperCoarse * 0.85 + paperFiberA * 0.55 + paperFiberB * 0.45) * 1.5,
      );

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
        Math.min(1, LUM_R * r + LUM_G * g + LUM_B * b),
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
