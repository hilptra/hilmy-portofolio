"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

/**
 * Tracks whether a pixel-art NPC stage element is intersecting the viewport
 * so idle rAF loops and GSAP timelines can pause cleanly off-screen.
 */
export function useStageInView(
  stageRef: RefObject<HTMLElement | null>,
  threshold = 0.08,
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold },
    );

    observer.observe(stage);
    return () => observer.disconnect();
  }, [stageRef, threshold]);

  return inView;
}

/**
 * Manages a single NPC speech bubble string and its auto-dismiss timeout,
 * clearing any pending timer on replacement or component unmount.
 */
export function useSpriteBubble(
  defaultDurationMs = 1600,
): readonly [string | null, (text: string, durationMs?: number) => void] {
  const [bubble, setBubble] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const showBubble = useCallback(
    (text: string, durationMs = defaultDurationMs) => {
      setBubble(text);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setBubble(null);
        timerRef.current = null;
      }, durationMs);
    },
    [defaultDurationMs],
  );

  return [bubble, showBubble] as const;
}
