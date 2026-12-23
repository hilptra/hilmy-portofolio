"use client";

import { useSyncExternalStore } from "react";

let motionPaused = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return motionPaused;
}

function getServerSnapshot() {
  return false;
}

export function setGlobalMotionPaused(next: boolean) {
  if (motionPaused === next) return;
  motionPaused = next;
  if (typeof document !== "undefined") {
    document.body.classList.toggle("motion-paused", next);
  }
  listeners.forEach((listener) => listener());
}

export function toggleGlobalMotion() {
  setGlobalMotionPaused(!motionPaused);
}

export function isGlobalMotionPaused() {
  return motionPaused;
}

export function useGlobalMotionPaused(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function subscribeVisibility(listener: () => void) {
  if (typeof document === "undefined") return () => {};
  document.addEventListener("visibilitychange", listener);
  return () => {
    document.removeEventListener("visibilitychange", listener);
  };
}

function getVisibilitySnapshot(): boolean {
  if (typeof document === "undefined") return true;
  return !document.hidden;
}

function getVisibilityServerSnapshot(): boolean {
  return true;
}

/**
 * Returns true while the browser tab/document is visible (`!document.hidden`),
 * backed by a single shared `visibilitychange` listener via useSyncExternalStore.
 */
export function useDocumentVisible(): boolean {
  return useSyncExternalStore(
    subscribeVisibility,
    getVisibilitySnapshot,
    getVisibilityServerSnapshot,
  );
}
