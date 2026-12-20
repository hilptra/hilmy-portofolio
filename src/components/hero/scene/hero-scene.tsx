"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MathUtils, MeshPhysicalMaterial, type Group } from "three";
import { createSculptureGeometry } from "./sculpture-geometry";
import { createStudioEnvironment } from "./studio-environment";
import type { SceneProfile } from "./use-scene-profile";

const DETAIL = {
  full: { loopSegments: 220, sectionSegments: 72 },
  lite: { loopSegments: 120, sectionSegments: 40 },
} as const;

const IDLE_SPIN_SPEED = 0.11; // radians per second
const POINTER_TILT = 0.28; // radians at the viewport edge
const SMOOTHING = 3.2;

type ActiveProfile = Exclude<SceneProfile, "unsupported">;

interface SculptureProps {
  profile: ActiveProfile;
}

function Sculpture({ profile }: SculptureProps) {
  const group = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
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
      group.current.rotation.set(1.05, 0.2, -0.35);
      invalidate();
    }
  }, [invalidate]);

  useFrame(({ viewport, clock }, delta) => {
    const target = group.current;
    if (!target) return;

    // Fit the sculpture to whichever side of the canvas is shorter.
    target.scale.setScalar(Math.min(viewport.width, viewport.height) / 3.5);
    if (!animated) return;

    const time = clock.elapsedTime;
    target.rotation.z -= delta * IDLE_SPIN_SPEED;
    target.rotation.x = MathUtils.damp(
      target.rotation.x,
      1.05 + pointer.current.y * POINTER_TILT,
      SMOOTHING,
      delta,
    );
    target.rotation.y = MathUtils.damp(
      target.rotation.y,
      0.2 + pointer.current.x * POINTER_TILT + Math.sin(time * 0.35) * 0.08,
      SMOOTHING,
      delta,
    );
    target.position.y = Math.sin(time * 0.6) * 0.06;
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
  onReady: () => void;
}

export default function HeroScene({ profile, active, onReady }: HeroSceneProps) {
  return (
    <Canvas
      frameloop={active && profile !== "still" ? "always" : "demand"}
      dpr={[1, profile === "full" ? 2 : 1.5]}
      camera={{ position: [0, 0, 6], fov: 30 }}
      gl={{ antialias: profile === "full", powerPreference: "high-performance" }}
      onCreated={onReady}
    >
      <Sculpture profile={profile} />
    </Canvas>
  );
}
