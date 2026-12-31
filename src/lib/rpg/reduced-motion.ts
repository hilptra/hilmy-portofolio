"use client";

import { useSyncExternalStore } from "react";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

let reducedMotionMq: MediaQueryList | null = null;
const listeners = new Set<() => void>();

function getReducedMotionMq(): MediaQueryList | null {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return null;
  }
  if (!reducedMotionMq) {
    reducedMotionMq = window.matchMedia(REDUCED_MOTION_QUERY);
  }
  return reducedMotionMq;
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  const mq = getReducedMotionMq();
  if (!mq) return () => {};
  if (listeners.size === 0 && typeof mq.addEventListener === "function") {
    mq.addEventListener("change", notifyListeners);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof mq.removeEventListener === "function") {
      mq.removeEventListener("change", notifyListeners);
    }
  };
}

/**
 * Synchronous OS reduced-motion snapshot for imperative RPG handlers.
 * Falls back to `false` (motion allowed) when `matchMedia` or `prefers-reduced-motion`
 * is unsupported by the browser.
 */
export function getRpgReducedMotionSnapshot(): boolean {
  return getReducedMotionMq()?.matches ?? false;
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Reactive OS `prefers-reduced-motion: reduce` hook backed by a single shared
 * `MediaQueryList` listener across all Pixel RPG consumers.
 */
export function useRpgReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    getRpgReducedMotionSnapshot,
    getServerSnapshot,
  );
}

/**
 * Combined RPG motion guard unifying global Motion Off state and OS reduced motion.
 */
export function useRpgMotionDisabled(): boolean {
  const globalPaused = useGlobalMotionPaused();
  const reducedMotion = useRpgReducedMotion();
  return globalPaused || reducedMotion;
}
