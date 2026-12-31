export const VERTEX_SHADER: string = /* glsl */ `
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

export const FLUID_COMPOSITE_SHADER: string = /* glsl */ `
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
export const FALLBACK_SDF_SHADER: string = /* glsl */ `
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
