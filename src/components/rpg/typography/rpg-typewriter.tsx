"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

const INITIAL_HOLD_MS = 1800;
const TYPING_INTERVAL_MS = 65;
const HOLD_DURATION_MS = 2000;
const DELETING_INTERVAL_MS = 40;
const NEXT_WORD_PAUSE_MS = 240;

interface TypewriterState {
  wordIndex: number;
  charIndex: number;
  phase: "holding" | "deleting" | "typing";
}

export interface RpgTypewriterProps {
  words: readonly string[];
  className?: string;
}

/**
 * Continuous cycling typewriter for Pixel RPG Hero subtitle.
 * - Uses `@/lib/rpg/reduced-motion` for Motion Off and reduced-motion gating.
 * - Single chained `setTimeout` state machine; zero permanent RAF.
 * - Direct `textContent` updates with `inline-grid` sizer to prevent CLS.
 * - Pauses timer & caret blink when `document.visibilityState === "hidden"` or
 *   when Hero leaves viewport (`IntersectionObserver`), resuming from last state.
 */
export function RpgTypewriter({ words, className }: RpgTypewriterProps) {
  const motionDisabled = useRpgMotionDisabled();

  const hostRef = useRef<HTMLSpanElement>(null);
  const visualRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<number>(0);
  const isInViewportRef = useRef(true);
  const isDocVisibleRef = useRef(true);

  const staticWord = words[0] ?? "";
  const longestWord = words.reduce(
    (longest, candidate) =>
      candidate.length > longest.length ? candidate : longest,
    staticWord,
  );

  const stateRef = useRef<TypewriterState>({
    wordIndex: 0,
    charIndex: staticWord.length,
    phase: "holding",
  });

  const clearTimer = useCallback(() => {
    if (timerRef.current !== 0) {
      window.clearTimeout(timerRef.current);
      timerRef.current = 0;
    }
  }, []);

  useEffect(() => {
    const visual = visualRef.current;
    const host = hostRef.current;

    if (motionDisabled || words.length <= 1) {
      clearTimer();
      stateRef.current = {
        wordIndex: 0,
        charIndex: staticWord.length,
        phase: "holding",
      };
      if (host) {
        host.dataset.active = "false";
      }
      if (visual && visual.textContent !== staticWord) {
        visual.textContent = staticWord;
      }
      return;
    }

    if (!visual || !host) return;

    isDocVisibleRef.current =
      typeof document === "undefined" ||
      document.visibilityState !== "hidden";

    stateRef.current = {
      wordIndex: 0,
      charIndex: staticWord.length,
      phase: "holding",
    };
    if (visual.textContent !== staticWord) {
      visual.textContent = staticWord;
    }

    const canRun = () =>
      !motionDisabled && isInViewportRef.current && isDocVisibleRef.current;

    const syncCaretActive = () => {
      host.dataset.active = canRun() ? "true" : "false";
    };

    const scheduleStep = (delayMs: number) => {
      clearTimer();
      syncCaretActive();
      if (!canRun()) return;
      timerRef.current = window.setTimeout(runStep, delayMs);
    };

    const runStep = () => {
      timerRef.current = 0;
      if (!canRun() || !visual.isConnected) {
        syncCaretActive();
        return;
      }

      const state = stateRef.current;
      const currentWord = words[state.wordIndex] ?? staticWord;

      if (state.phase === "holding") {
        state.phase = "deleting";
        scheduleStep(DELETING_INTERVAL_MS);
        return;
      }

      if (state.phase === "deleting") {
        if (state.charIndex > 0) {
          state.charIndex -= 1;
          visual.textContent = currentWord.slice(0, state.charIndex);
          scheduleStep(
            state.charIndex > 0 ? DELETING_INTERVAL_MS : NEXT_WORD_PAUSE_MS,
          );
          return;
        }
        state.wordIndex = (state.wordIndex + 1) % words.length;
        state.phase = "typing";
        scheduleStep(TYPING_INTERVAL_MS);
        return;
      }

      const targetWord = words[state.wordIndex] ?? staticWord;
      if (state.charIndex < targetWord.length) {
        state.charIndex += 1;
        visual.textContent = targetWord.slice(0, state.charIndex);
        if (state.charIndex < targetWord.length) {
          scheduleStep(TYPING_INTERVAL_MS);
        } else {
          state.phase = "holding";
          scheduleStep(HOLD_DURATION_MS);
        }
        return;
      }

      state.phase = "holding";
      scheduleStep(HOLD_DURATION_MS);
    };

    const resumeIfReady = () => {
      syncCaretActive();
      if (!canRun() || timerRef.current !== 0) return;
      const { phase } = stateRef.current;
      const delay =
        phase === "holding"
          ? HOLD_DURATION_MS
          : phase === "deleting"
            ? DELETING_INTERVAL_MS
            : TYPING_INTERVAL_MS;
      scheduleStep(delay);
    };

    const onVisibilityChange = () => {
      isDocVisibleRef.current = document.visibilityState !== "hidden";
      if (!isDocVisibleRef.current) {
        clearTimer();
        syncCaretActive();
      } else {
        resumeIfReady();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            isInViewportRef.current = entry.isIntersecting;
            if (!entry.isIntersecting) {
              clearTimer();
              syncCaretActive();
            } else {
              resumeIfReady();
            }
          }
        },
        { threshold: 0.05 },
      );
      observer.observe(host);
    }

    scheduleStep(INITIAL_HOLD_MS);

    return () => {
      clearTimer();
      host.dataset.active = "false";
      document.removeEventListener("visibilitychange", onVisibilityChange);
      observer?.disconnect();
    };
  }, [clearTimer, motionDisabled, staticWord, words]);

  return (
    <span
      ref={hostRef}
      data-active="false"
      className={`rpg-typewriter inline-grid align-baseline max-w-full ${className ?? ""}`}
    >
      <span className="sr-only">{staticWord}</span>
      <span
        aria-hidden="true"
        className="invisible select-none col-start-1 row-start-1 pointer-events-none"
      >
        {longestWord}
        <span className="rpg-typewriter-caret-spacer" />
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1">
        <span ref={visualRef}>{staticWord}</span>
        <span aria-hidden="true" className="rpg-typewriter-caret" />
      </span>
    </span>
  );
}
