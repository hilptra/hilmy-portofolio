"use client";

import { useSyncExternalStore } from "react";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

let finePointerMq: MediaQueryList | null = null;
const listeners = new Set<() => void>();

function getFinePointerMq(): MediaQueryList | null {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return null;
  }
  if (!finePointerMq) {
    finePointerMq = window.matchMedia(FINE_POINTER_QUERY);
  }
  return finePointerMq;
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  const mq = getFinePointerMq();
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

function getSnapshot(): boolean {
  return getFinePointerMq()?.matches ?? false;
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Reactive `(hover: hover) and (pointer: fine)` hook backed by a single shared
 * `MediaQueryList` listener so interactive effects can skip mouse-only listeners
 * on touch devices without pulling GSAP/Professional dependencies into `/`.
 */
export function useFinePointer(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
