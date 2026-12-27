"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

export interface RpgTextMaskRevealProps {
  children: ReactNode;
  className?: string;
}

/**
 * Progressive-enhancement `clip-path` mask reveal for Pixel RPG realm `<h2>` headings.
 * - Animates only `clip-path` on an inner `<span>` so parent `[data-scrub]` GSAP
 *   `transform`/`opacity` animations never conflict.
 * - Visible by default on SSR and initial HTML; clipped only after `IntersectionObserver`
 *   attaches (`data-mask-state="ready"`).
 */
export function RpgTextMaskReveal({
  children,
  className,
}: RpgTextMaskRevealProps) {
  const motionDisabled = useRpgMotionDisabled();
  const maskRef = useRef<HTMLSpanElement>(null);
  const hasRevealedRef = useRef(false);

  useEffect(() => {
    const el = maskRef.current;
    if (!el) return;

    if (
      motionDisabled ||
      hasRevealedRef.current ||
      typeof IntersectionObserver === "undefined"
    ) {
      el.dataset.maskState = "revealed";
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            hasRevealedRef.current = true;
            el.dataset.maskState = "revealed";
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px" },
    );

    const observeTarget = el.parentElement ?? el;
    el.dataset.maskState = "ready";
    observer.observe(observeTarget);

    return () => {
      observer.disconnect();
      if (!hasRevealedRef.current && el.isConnected) {
        delete el.dataset.maskState;
      }
    };
  }, [motionDisabled]);

  if (motionDisabled) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span
      ref={maskRef}
      className={
        className ? `rpg-text-mask-reveal ${className}` : "rpg-text-mask-reveal"
      }
    >
      {children}
    </span>
  );
}
