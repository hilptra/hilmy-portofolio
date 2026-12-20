import { useSyncExternalStore } from "react";

/**
 * - `unsupported`: no WebGL (or not yet known on the server) → static poster.
 * - `still`: reduced motion → one rendered frame, no animation or pointer input.
 * - `lite`: touch / low-core devices → lower resolution and geometry detail.
 * - `full`: capable desktop → full detail and pointer interaction.
 */
export type SceneProfile = "unsupported" | "still" | "lite" | "full";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const LOW_POWER_CORE_COUNT = 4;

let webglSupport: boolean | undefined;

function hasWebGL(): boolean {
  if (webglSupport !== undefined) return webglSupport;
  const canvas = document.createElement("canvas");
  const context =
    canvas.getContext("webgl2") ?? canvas.getContext("webgl");
  webglSupport = context !== null;
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return webglSupport;
}

function getProfile(): SceneProfile {
  if (!hasWebGL()) return "unsupported";
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return "still";
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const isLowPower = navigator.hardwareConcurrency <= LOW_POWER_CORE_COUNT;
  return isCoarsePointer || isLowPower ? "lite" : "full";
}

function subscribe(callback: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

const getServerProfile = (): SceneProfile => "unsupported";

export function useSceneProfile(): SceneProfile {
  return useSyncExternalStore(subscribe, getProfile, getServerProfile);
}
