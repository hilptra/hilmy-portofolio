"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

export interface RpgBlurRevealProps {
  children: ReactNode;
  className?: string;
}

/**
 * Progressive-enhancement subtle blur-to-focus transition for Pixel RPG
 * supporting copy and lore paragraphs.
 * - Visible and crisp by default on SSR and initial HTML.
 * - Applies subtle initial blur (`3px`) only after `IntersectionObserver`
 *   attaches (`data-blur-state="ready"`), then transitions once to focus.
 */
export function RpgBlurReveal({ children, className }: RpgBlurRevealProps) {
  const motionDisabled = useRpgMotionDisabled();
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const hasRevealedRef = useRef(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    if (
      motionDisabled ||
      hasRevealedRef.current ||
      typeof IntersectionObserver === "undefined"
    ) {
      el.dataset.blurState = "revealed";
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            hasRevealedRef.current = true;
            el.dataset.blurState = "revealed";
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px" },
    );

    el.dataset.blurState = "ready";
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (!hasRevealedRef.current && el.isConnected) {
        delete el.dataset.blurState;
      }
    };
  }, [motionDisabled]);

  if (motionDisabled) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span
      ref={wrapperRef}
      className={
        className ? `rpg-blur-reveal ${className}` : "rpg-blur-reveal"
      }
    >
      {children}
    </span>
  );
}
