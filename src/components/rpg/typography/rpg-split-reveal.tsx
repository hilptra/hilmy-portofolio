"use client";

import { Fragment, useEffect, useRef } from "react";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

const DEFAULT_STAGGER_MS = 32;
const MAX_STAGGER_INDEX = 10;

export interface RpgSplitRevealProps {
  children: string;
  className?: string;
  staggerMs?: number;
}

/**
 * Progressive-enhancement word-by-word reveal for Pixel RPG card and entry headings.
 * - Preserves parent semantic heading (`<h3>`, etc.) and full text for screen readers.
 * - Uses `@/lib/rpg/reduced-motion` for Motion Off and reduced-motion gating.
 * - Single `IntersectionObserver` (`once`) per instance; zero RAF, zero timers.
 */
export function RpgSplitReveal({
  children,
  className,
  staggerMs = DEFAULT_STAGGER_MS,
}: RpgSplitRevealProps) {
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
      el.dataset.splitState = "revealed";
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            hasRevealedRef.current = true;
            el.dataset.splitState = "revealed";
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px" },
    );

    el.dataset.splitState = "ready";
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (!hasRevealedRef.current && el.isConnected) {
        delete el.dataset.splitState;
      }
    };
  }, [motionDisabled]);

  if (motionDisabled) {
    return <span className={className}>{children}</span>;
  }

  const words = children.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span
      ref={wrapperRef}
      className={
        className ? `rpg-split-reveal ${className}` : "rpg-split-reveal"
      }
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {words.map((word, idx) => {
          const staggerIndex = Math.min(idx, MAX_STAGGER_INDEX);
          return (
            <Fragment key={`${idx}-${word}`}>
              {idx > 0 ? " " : ""}
              <span
                className="rpg-split-word"
                style={{ transitionDelay: `${staggerIndex * staggerMs}ms` }}
              >
                {word}
              </span>
            </Fragment>
          );
        })}
      </span>
    </span>
  );
}
