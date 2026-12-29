import * as THREE from "three";

export const FLUID_SIM_RES = 64;
export const FLUID_DYE_RES = 128;
export const FLUID_PRESSURE_ITERATIONS = 8;

const VORTICITY_STRENGTH = 12.5;
const VELOCITY_DISSIPATION_RATE = 1.45;
export const DYE_DISSIPATION_RATE = 1.05;
const PRESSURE_DISSIPATION = 0.8;

const BASE_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;

uniform vec2 texelSize;

void main() {
  vUv = uv;
  vL = uv - vec2(texelSize.x, 0.0);
  vR = uv + vec2(texelSize.x, 0.0);
  vT = uv + vec2(0.0, texelSize.y);
  vB = uv - vec2(0.0, texelSize.y);
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const SPLAT_SHADER = /* glsl */ `
precision highp float;

varying vec2 vUv;
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
uniform float maxClamp;

void main() {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / max(radius, 0.0001)) * color;
  vec3 base = texture2D(uTarget, vUv).xyz;
  vec3 combined = base + splat;
  if (maxClamp > 0.0) {
    combined = min(combined, vec3(maxClamp));
  }
  gl_FragColor = vec4(combined, 1.0);
}
`;

const ADVECTION_SHADER = /* glsl */ `
precision highp float;

varying vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;

void main() {
  vec2 coord = clamp(vUv - dt * texture2D(uVelocity, vUv).xy * texelSize, vec2(0.0), vec2(1.0));
  vec4 result = texture2D(uSource, coord);
  gl_FragColor = vec4(result.rgb * dissipation, 1.0);
}
`;

const DIVERGENCE_SHADER = /* glsl */ `
precision highp float;

varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uVelocity;

void main() {
  float L = texture2D(uVelocity, vL).x;
  float R = texture2D(uVelocity, vR).x;
  float T = texture2D(uVelocity, vT).y;
  float B = texture2D(uVelocity, vB).y;

  vec2 C = texture2D(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x;
  if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y;
  if (vB.y < 0.0) B = -C.y;

  float div = 0.5 * (R - L + T - B);
  gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

const CURL_SHADER = /* glsl */ `
precision highp float;

varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uVelocity;

void main() {
  float L = texture2D(uVelocity, vL).y;
  float R = texture2D(uVelocity, vR).y;
  float T = texture2D(uVelocity, vT).x;
  float B = texture2D(uVelocity, vB).x;
  float vorticity = R - L - T + B;
  gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}
`;

const VORTICITY_SHADER = /* glsl */ `
precision highp float;

varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;

void main() {
  float L = texture2D(uCurl, vL).x;
  float R = texture2D(uCurl, vR).x;
  float T = texture2D(uCurl, vT).x;
  float B = texture2D(uCurl, vB).x;
  float C = texture2D(uCurl, vUv).x;

  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;

  vec2 vel = texture2D(uVelocity, vUv).xy;
  gl_FragColor = vec4(vel + force * dt, 0.0, 1.0);
}
`;

const CLEAR_SHADER = /* glsl */ `
precision highp float;

varying vec2 vUv;
uniform sampler2D uTexture;
uniform float value;

void main() {
  gl_FragColor = value * texture2D(uTexture, vUv);
}
`;

const PRESSURE_SHADER = /* glsl */ `
precision highp float;

varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;

void main() {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  float div = texture2D(uDivergence, vUv).x;
  float pressure = (L + R + B + T - div) * 0.25;
  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
}
`;

const GRADIENT_SUBTRACT_SHADER = /* glsl */ `
precision highp float;

varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;

void main() {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  vec2 vel = texture2D(uVelocity, vUv).xy;
  vel.xy -= vec2(R - L, T - B);
  gl_FragColor = vec4(vel, 0.0, 1.0);
}
`;

interface PingPongFbo {
  read: THREE.WebGLRenderTarget;
  write: THREE.WebGLRenderTarget;
  swap: () => void;
  dispose: () => void;
}

function createRenderTarget(
  width: number,
  height: number,
  filter: THREE.MagnificationTextureFilter,
): THREE.WebGLRenderTarget {
  return new THREE.WebGLRenderTarget(width, height, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: filter,
    magFilter: filter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false,
  });
}

function createPingPongFbo(
  width: number,
  height: number,
  filter: THREE.MagnificationTextureFilter,
): PingPongFbo {
  let read = createRenderTarget(width, height, filter);
  let write = createRenderTarget(width, height, filter);
  return {
    get read() {
      return read;
    },
    get write() {
      return write;
    },
    swap() {
      const tmp = read;
      read = write;
      write = tmp;
    },
    dispose() {
      read.dispose();
      write.dispose();
    },
  };
}

function isHalfFloatRenderable(renderer: THREE.WebGLRenderer): boolean {
  const gl = renderer.getContext();
  const prevTarget = renderer.getRenderTarget();
  const probe = createRenderTarget(4, 4, THREE.NearestFilter);
  try {
    renderer.setRenderTarget(probe);
    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    return status === gl.FRAMEBUFFER_COMPLETE;
  } catch {
    return false;
  } finally {
    renderer.setRenderTarget(prevTarget);
    probe.dispose();
  }
}

function supportsHalfFloatLinear(renderer: THREE.WebGLRenderer): boolean {
  if (renderer.capabilities.isWebGL2) return true;
  const gl = renderer.getContext();
  return Boolean(gl.getExtension("OES_texture_half_float_linear"));
}

export interface RpgFluidSim {
  readonly dyeTexture: THREE.Texture;
  readonly velocityTexture: THREE.Texture;
  splat: (
    x: number,
    y: number,
    vx: number,
    vy: number,
    dyeAmount: number,
    radius: number,
    aspectRatio: number,
  ) => void;
  step: (dt: number, preserveDye: boolean, accumulateDye?: boolean) => void;
  clearAll: () => void;
  dispose: (skipGlDelete?: boolean) => void;
}

/**
 * Clean-room GPU Eulerian fluid simulation (Stable Fluids) using Three.js
 * ping-pong WebGLRenderTargets (64x64 velocity/pressure, 128x128 dye mask).
 * Returns `null` when HalfFloat framebuffers are not supported by the GPU.
 */
export function createRpgFluidSim(
  renderer: THREE.WebGLRenderer,
): RpgFluidSim | null {
  if (!isHalfFloatRenderable(renderer)) {
    return null;
  }

  const linearFilter = supportsHalfFloatLinear(renderer)
    ? THREE.LinearFilter
    : THREE.NearestFilter;

  const velocity = createPingPongFbo(FLUID_SIM_RES, FLUID_SIM_RES, linearFilter);
  const pressure = createPingPongFbo(
    FLUID_SIM_RES,
    FLUID_SIM_RES,
    THREE.NearestFilter,
  );
  const divergence = createRenderTarget(
    FLUID_SIM_RES,
    FLUID_SIM_RES,
    THREE.NearestFilter,
  );
  const curl = createRenderTarget(
    FLUID_SIM_RES,
    FLUID_SIM_RES,
    THREE.NearestFilter,
  );
  const dye = createPingPongFbo(FLUID_DYE_RES, FLUID_DYE_RES, linearFilter);

  const simTexelSize = new THREE.Vector2(
    1 / FLUID_SIM_RES,
    1 / FLUID_SIM_RES,
  );
  const dyeTexelSize = new THREE.Vector2(
    1 / FLUID_DYE_RES,
    1 / FLUID_DYE_RES,
  );

  const createPassMaterial = (
    fragmentShader: string,
    uniforms: Record<string, THREE.IUniform>,
  ) =>
    new THREE.ShaderMaterial({
      vertexShader: BASE_VERTEX_SHADER,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });

  const splatMat = createPassMaterial(SPLAT_SHADER, {
    texelSize: { value: simTexelSize },
    uTarget: { value: null },
    aspectRatio: { value: 1 },
    color: { value: new THREE.Vector3() },
    point: { value: new THREE.Vector2(0.5, 0.5) },
    radius: { value: 0.04 },
    maxClamp: { value: 0 },
  });

  const advectionMat = createPassMaterial(ADVECTION_SHADER, {
    texelSize: { value: simTexelSize },
    uVelocity: { value: null },
    uSource: { value: null },
    dt: { value: 0.016 },
    dissipation: { value: 0.98 },
  });

  const divergenceMat = createPassMaterial(DIVERGENCE_SHADER, {
    texelSize: { value: simTexelSize },
    uVelocity: { value: null },
  });

  const curlMat = createPassMaterial(CURL_SHADER, {
    texelSize: { value: simTexelSize },
    uVelocity: { value: null },
  });

  const vorticityMat = createPassMaterial(VORTICITY_SHADER, {
    texelSize: { value: simTexelSize },
    uVelocity: { value: null },
    uCurl: { value: null },
    curl: { value: VORTICITY_STRENGTH },
    dt: { value: 0.016 },
  });

  const clearMat = createPassMaterial(CLEAR_SHADER, {
    texelSize: { value: simTexelSize },
    uTexture: { value: null },
    value: { value: PRESSURE_DISSIPATION },
  });

  const pressureMat = createPassMaterial(PRESSURE_SHADER, {
    texelSize: { value: simTexelSize },
    uPressure: { value: null },
    uDivergence: { value: null },
  });

  const gradientMat = createPassMaterial(GRADIENT_SUBTRACT_SHADER, {
    texelSize: { value: simTexelSize },
    uPressure: { value: null },
    uVelocity: { value: null },
  });

  const simScene = new THREE.Scene();
  const simCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const simGeometry = new THREE.PlaneGeometry(2, 2);
  const simQuad = new THREE.Mesh(simGeometry, splatMat);
  simScene.add(simQuad);

  const blit = (
    target: THREE.WebGLRenderTarget,
    mat: THREE.ShaderMaterial,
  ) => {
    simQuad.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(simScene, simCamera);
  };

  const clearTarget = (rt: THREE.WebGLRenderTarget) => {
    renderer.setRenderTarget(rt);
    renderer.clearColor();
  };

  const splat = (
    x: number,
    y: number,
    vx: number,
    vy: number,
    dyeAmount: number,
    radius: number,
    aspectRatio: number,
  ) => {
    const prevTarget = renderer.getRenderTarget();

    splatMat.uniforms.aspectRatio.value = aspectRatio;
    splatMat.uniforms.point.value.set(x, y);

    splatMat.uniforms.uTarget.value = velocity.read.texture;
    splatMat.uniforms.color.value.set(vx, vy, 0);
    splatMat.uniforms.radius.value = radius;
    splatMat.uniforms.maxClamp.value = 0;
    blit(velocity.write, splatMat);
    velocity.swap();

    if (dyeAmount > 0) {
      splatMat.uniforms.uTarget.value = dye.read.texture;
      splatMat.uniforms.color.value.set(dyeAmount, dyeAmount, dyeAmount);
      splatMat.uniforms.radius.value = radius * 1.25;
      splatMat.uniforms.maxClamp.value = 1.0;
      blit(dye.write, splatMat);
      dye.swap();
    }

    renderer.setRenderTarget(prevTarget);
  };

  const step = (dt: number, preserveDye: boolean, accumulateDye = false) => {
    const prevTarget = renderer.getRenderTarget();

    // 1. Curl
    curlMat.uniforms.uVelocity.value = velocity.read.texture;
    blit(curl, curlMat);

    // 2. Vorticity Confinement
    vorticityMat.uniforms.uVelocity.value = velocity.read.texture;
    vorticityMat.uniforms.uCurl.value = curl.texture;
    vorticityMat.uniforms.dt.value = dt;
    blit(velocity.write, vorticityMat);
    velocity.swap();

    // 3. Divergence
    divergenceMat.uniforms.uVelocity.value = velocity.read.texture;
    blit(divergence, divergenceMat);

    // 4. Pressure Dissipation + Jacobi Iterations
    clearMat.uniforms.uTexture.value = pressure.read.texture;
    clearMat.uniforms.value.value = PRESSURE_DISSIPATION;
    blit(pressure.write, clearMat);
    pressure.swap();

    pressureMat.uniforms.uDivergence.value = divergence.texture;
    for (let i = 0; i < FLUID_PRESSURE_ITERATIONS; i++) {
      pressureMat.uniforms.uPressure.value = pressure.read.texture;
      blit(pressure.write, pressureMat);
      pressure.swap();
    }

    // 5. Gradient Subtraction
    gradientMat.uniforms.uPressure.value = pressure.read.texture;
    gradientMat.uniforms.uVelocity.value = velocity.read.texture;
    blit(velocity.write, gradientMat);
    velocity.swap();

    // 6. Velocity Advection
    advectionMat.uniforms.texelSize.value = simTexelSize;
    advectionMat.uniforms.uVelocity.value = velocity.read.texture;
    advectionMat.uniforms.uSource.value = velocity.read.texture;
    advectionMat.uniforms.dt.value = dt;
    advectionMat.uniforms.dissipation.value = Math.exp(
      -VELOCITY_DISSIPATION_RATE * dt,
    );
    blit(velocity.write, advectionMat);
    velocity.swap();

    // 7. Dye / Mask Advection
    advectionMat.uniforms.texelSize.value = dyeTexelSize;
    advectionMat.uniforms.uVelocity.value = velocity.read.texture;
    advectionMat.uniforms.uSource.value = dye.read.texture;
    advectionMat.uniforms.dt.value = dt;
    advectionMat.uniforms.dissipation.value = preserveDye
      ? Math.exp(-0.18 * dt)
      : accumulateDye
        ? Math.exp(-0.48 * dt)
        : Math.exp(-DYE_DISSIPATION_RATE * dt);
    blit(dye.write, advectionMat);
    dye.swap();

    renderer.setRenderTarget(prevTarget);
  };

  const clearAll = () => {
    const prevTarget = renderer.getRenderTarget();
    clearTarget(velocity.read);
    clearTarget(velocity.write);
    clearTarget(pressure.read);
    clearTarget(pressure.write);
    clearTarget(divergence);
    clearTarget(curl);
    clearTarget(dye.read);
    clearTarget(dye.write);
    renderer.setRenderTarget(prevTarget);
  };

  const dispose = (skipGlDelete = false) => {
    if (!skipGlDelete) {
      velocity.dispose();
      pressure.dispose();
      divergence.dispose();
      curl.dispose();
      dye.dispose();
      simGeometry.dispose();
      splatMat.dispose();
      advectionMat.dispose();
      divergenceMat.dispose();
      curlMat.dispose();
      vorticityMat.dispose();
      clearMat.dispose();
      pressureMat.dispose();
      gradientMat.dispose();
    }
  };

  clearAll();

  return {
    get dyeTexture() {
      return dye.read.texture;
    },
    get velocityTexture() {
      return velocity.read.texture;
    },
    splat,
    step,
    clearAll,
    dispose,
  };
}
