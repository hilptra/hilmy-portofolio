"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MathUtils, MeshPhysicalMaterial, type Group } from "three";
import { createSculptureGeometry } from "./sculpture-geometry";
import { createStudioEnvironment } from "./studio-environment";
import type { SceneProfile } from "./use-scene-profile";

const DETAIL = {
  full: { loopSegments: 220, sectionSegments: 72 },
  lite: { loopSegments: 120, sectionSegments: 40 },
} as const;

const BASE_ROTATION_X = 1.05;
const BASE_ROTATION_Y = 0.2;
const BASE_ROTATION_Z = -0.35;

const IDLE_SPIN_SPEED = 0.11; // radians per second
const POINTER_TILT = 0.28; // radians at the viewport edge
const SMOOTHING = 3.2;

// Bounded scroll-linked offsets applied as Hero exits (progress 0 -> 1)
const SCROLL_ROTATE_X = 0.32;
const SCROLL_ROTATE_Y = 0.45;
const SCROLL_ROTATE_Z = 0.25;
const SCROLL_LIFT_Y = 0.18;
const SCROLL_SCALE_REDUCTION = 0.12;

type ActiveProfile = Exclude<SceneProfile, "unsupported">;

interface SculptureProps {
  profile: ActiveProfile;
  scrollProgress: RefObject<number>;
}

function Sculpture({ profile, scrollProgress }: SculptureProps) {
  const group = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const idleSpin = useRef(0);
  const hasInitialScale = useRef(false);
  const gl = useThree((state) => state.gl);
  const getState = useThree((state) => state.get);
  const invalidate = useThree((state) => state.invalidate);
  const animated = profile !== "still";
  const interactive = profile === "full";

  const geometry = useMemo(
    () => createSculptureGeometry(DETAIL[profile === "full" ? "full" : "lite"]),
    [profile],
  );
  const material = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: "#e6ebff",
        metalness: 1,
        roughness: 0.12,
        iridescence: 1,
        iridescenceIOR: 1.7,
        iridescenceThicknessRange: [220, 720],
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.15,
      }),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
    },
    [geometry],
  );
  useEffect(() => () => material.dispose(), [material]);

  useLayoutEffect(() => {
    // The scene lives in the R3F store; it is read imperatively because this
    // effect synchronizes it with an externally created GPU resource.
    const { scene } = getState();
    const environment = createStudioEnvironment(gl);
    scene.environment = environment;
    invalidate();
    return () => {
      scene.environment = null;
      environment.dispose();
    };
  }, [gl, getState, invalidate]);

  useEffect(() => {
    if (!interactive) return;
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [interactive]);

  // Static pose used for the single "still" frame and as the animation start.
  useLayoutEffect(() => {
    if (group.current) {
      group.current.rotation.set(
        BASE_ROTATION_X,
        BASE_ROTATION_Y,
        BASE_ROTATION_Z,
      );
      invalidate();
    }
  }, [invalidate]);

  useFrame(({ viewport, clock }, delta) => {
    const target = group.current;
    if (!target) return;

    const baseScale = Math.min(viewport.width, viewport.height) / 3.5;

    if (!animated) {
      target.scale.setScalar(baseScale);
      return;
    }

    const time = clock.elapsedTime;
    const clampedDelta = Math.min(delta, 0.1);
    const scroll = MathUtils.clamp(scrollProgress.current, 0, 1);

    idleSpin.current -= clampedDelta * IDLE_SPIN_SPEED;

    const targetScale = baseScale * (1 - scroll * SCROLL_SCALE_REDUCTION);
    if (!hasInitialScale.current) {
      target.scale.setScalar(targetScale);
      hasInitialScale.current = true;
    } else {
      target.scale.setScalar(
        MathUtils.damp(target.scale.x, targetScale, SMOOTHING, clampedDelta),
      );
    }

    target.rotation.x = MathUtils.damp(
      target.rotation.x,
      BASE_ROTATION_X +
        pointer.current.y * POINTER_TILT +
        scroll * SCROLL_ROTATE_X,
      SMOOTHING,
      clampedDelta,
    );
    target.rotation.y = MathUtils.damp(
      target.rotation.y,
      BASE_ROTATION_Y +
        pointer.current.x * POINTER_TILT +
        Math.sin(time * 0.35) * 0.08 +
        scroll * SCROLL_ROTATE_Y,
      SMOOTHING,
      clampedDelta,
    );
    target.rotation.z = MathUtils.damp(
      target.rotation.z,
      BASE_ROTATION_Z + idleSpin.current + scroll * SCROLL_ROTATE_Z,
      SMOOTHING,
      clampedDelta,
    );

    // Keep vertical lift restrained on lite/mobile profiles so the sculpture
    // stays centered inside its shorter responsive container.
    const liftAmplitude = profile === "full" ? SCROLL_LIFT_Y : 0.08;
    target.position.y = MathUtils.damp(
      target.position.y,
      Math.sin(time * 0.6) * 0.06 + scroll * liftAmplitude,
      SMOOTHING,
      clampedDelta,
    );
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry} material={material} />
    </group>
  );
}

interface HeroSceneProps {
  profile: ActiveProfile;
  /** False while the hero is scrolled out of view, so the GPU can idle. */
  active: boolean;
  scrollProgress: RefObject<number>;
  onReady: () => void;
}

export default function HeroScene({
  profile,
  active,
  scrollProgress,
  onReady,
}: HeroSceneProps) {
  return (
    <Canvas
      frameloop={active && profile !== "still" ? "always" : "demand"}
      dpr={[1, profile === "full" ? 2 : 1.5]}
      camera={{ position: [0, 0, 6], fov: 30 }}
      gl={{ antialias: profile === "full", powerPreference: "high-performance" }}
      onCreated={onReady}
    >
      <Sculpture profile={profile} scrollProgress={scrollProgress} />
    </Canvas>
  );
}
