"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type FocusEventHandler,
  type PointerEventHandler,
} from "react";
import {
  useFinePointer,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";

const SCRAMBLE_STORAGE_PREFIX = "hilmy_pro_scramble_v1:";
const SCRAMBLE_DURATION_MS = 600;
const SCRAMBLE_STEPS = 18;

const UPPER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER_CHARS = "abcdefghijklmnopqrstuvwxyz";
const DIGIT_CHARS = "0123456789";

/**
 * Module-level fallback when `sessionStorage` is unavailable or restricted,
 * preventing duplicate scrambles within the same SPA runtime.
 */
const memoryPlayedIds = new Set<string>();

function hasScramblePlayed(id: string): boolean {
  if (memoryPlayedIds.has(id)) return true;
  try {
    if (typeof window === "undefined") return false;
    const stored = window.sessionStorage.getItem(
      `${SCRAMBLE_STORAGE_PREFIX}${id}`,
    );
    if (stored === "1") {
      memoryPlayedIds.add(id);
      return true;
    }
  } catch {
    // Ignore storage access errors (e.g. private mode or restricted storage)
  }
  return false;
}

function markScramblePlayed(id: string): void {
  memoryPlayedIds.add(id);
  try {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(`${SCRAMBLE_STORAGE_PREFIX}${id}`, "1");
  } catch {
    // Module-level Set still guards against replays in this session
  }
}

export interface ProScrambleTextProps {
  /** Stable semantic ID (must not include locale) for once-per-session persistence. */
  id: string;
  text: string;
  as?: "span" | "h3" | "p" | "div";
  className?: string;
}

/**
 * Restrained one-time-per-session text decode effect for `/professional` kickers
 * and short editorial labels. Uses custom `requestAnimationFrame`, preserves
 * screen-reader text at all times, and restores final text on any interruption.
 */
export function ProScrambleText({
  id,
  text,
  as = "span",
  className,
}: ProScrambleTextProps) {
  const motionDisabled = useProMotionDisabled();
  const isFinePointer = useFinePointer();

  const hostRef = useRef<HTMLElement | null>(null);
  const visualRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number>(0);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const isScramblingRef = useRef<boolean>(false);
  const textRef = useRef<string>(text);

  const disconnectObserver = useCallback(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
  }, []);

  const restoreFinalText = useCallback(() => {
    if (rafRef.current !== 0) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    isScramblingRef.current = false;

    const host = hostRef.current;
    if (host && host.style.minWidth) {
      host.style.minWidth = "";
    }

    const visual = visualRef.current;
    if (visual && visual.textContent !== textRef.current) {
      visual.textContent = textRef.current;
    }
  }, []);

  const startScramble = useCallback(() => {
    if (motionDisabled || isScramblingRef.current) return;
    if (
      typeof document !== "undefined" &&
      document.visibilityState === "hidden"
    ) {
      return;
    }
    if (hasScramblePlayed(id)) {
      disconnectObserver();
      return;
    }

    const finalText = textRef.current;
    const len = finalText.length;
    if (!finalText.trim() || len === 0) return;

    const host = hostRef.current;
    const visual = visualRef.current;
    if (!host || !visual) return;

    markScramblePlayed(id);
    disconnectObserver();

    const rawWidth = Math.ceil(host.getBoundingClientRect().width);
    const maxParentWidth = host.parentElement?.clientWidth || rawWidth;
    const lockedWidth = Math.min(rawWidth, maxParentWidth);
    if (lockedWidth > 0) {
      host.style.minWidth = `${lockedWidth}px`;
    }

    const buffer = new Array<string>(len);
    isScramblingRef.current = true;
    let startTime = 0;
    let lastStep = -1;

    const tick = (now: number) => {
      if (!isScramblingRef.current || !visual.isConnected) {
        restoreFinalText();
        return;
      }

      if (startTime === 0) {
        startTime = now;
      }

      const linear = Math.min(1, (now - startTime) / SCRAMBLE_DURATION_MS);
      if (linear >= 1) {
        restoreFinalText();
        return;
      }

      const step = Math.floor(linear * SCRAMBLE_STEPS);

      if (step !== lastStep) {
        lastStep = step;
        const resolvedCount = Math.floor(Math.pow(linear, 1.25) * len);

        for (let i = 0; i < len; i++) {
          const ch = finalText[i];
          if (i < resolvedCount || !/[A-Za-z0-9]/.test(ch)) {
            buffer[i] = ch;
          } else {
            const seed = (i * 19 + step * 7) >>> 0;
            if (ch >= "0" && ch <= "9") {
              buffer[i] = DIGIT_CHARS[seed % DIGIT_CHARS.length];
            } else if (ch >= "a" && ch <= "z") {
              buffer[i] = LOWER_CHARS[seed % LOWER_CHARS.length];
            } else {
              buffer[i] = UPPER_CHARS[seed % UPPER_CHARS.length];
            }
          }
        }

        visual.textContent = buffer.join("");
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [disconnectObserver, id, motionDisabled, restoreFinalText]);

  useEffect(() => {
    textRef.current = text;
    if (isScramblingRef.current) {
      restoreFinalText();
    }
  }, [text, restoreFinalText]);

  useEffect(() => {
    if (motionDisabled) {
      restoreFinalText();
      disconnectObserver();
      return;
    }

    if (hasScramblePlayed(id)) {
      restoreFinalText();
      return;
    }

    const host = hostRef.current;
    if (!host) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden" && isScramblingRef.current) {
        restoreFinalText();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              startScramble();
              break;
            }
          }
        },
        { threshold: 0.2, rootMargin: "0px 0px -14% 0px" },
      );
      observer.observe(host);
      observerRef.current = observer;
    }

    return () => {
      disconnectObserver();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      restoreFinalText();
    };
  }, [disconnectObserver, id, motionDisabled, restoreFinalText, startScramble]);

  const handlePointerEnter: PointerEventHandler<HTMLElement> = (event) => {
    if (!isFinePointer || event.pointerType !== "mouse") return;
    startScramble();
  };

  const handleFocus: FocusEventHandler<HTMLElement> = () => {
    startScramble();
  };

  const setHostRef = (node: HTMLElement | null) => {
    hostRef.current = node;
  };

  const content = (
    <>
      <span className="sr-only">{text}</span>
      <span ref={visualRef} aria-hidden="true">
        {text}
      </span>
    </>
  );

  switch (as) {
    case "h3":
      return (
        <h3
          ref={setHostRef}
          className={className}
          onPointerEnter={handlePointerEnter}
          onFocus={handleFocus}
        >
          {content}
        </h3>
      );
    case "p":
      return (
        <p
          ref={setHostRef}
          className={className}
          onPointerEnter={handlePointerEnter}
          onFocus={handleFocus}
        >
          {content}
        </p>
      );
    case "div":
      return (
        <div
          ref={setHostRef}
          className={className}
          onPointerEnter={handlePointerEnter}
          onFocus={handleFocus}
        >
          {content}
        </div>
      );
    default:
      return (
        <span
          ref={setHostRef}
          className={className}
          onPointerEnter={handlePointerEnter}
          onFocus={handleFocus}
        >
          {content}
        </span>
      );
  }
}
