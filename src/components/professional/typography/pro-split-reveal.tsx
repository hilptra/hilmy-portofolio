"use client";

import { Fragment, useEffect, useRef } from "react";
import { useProMotionDisabled } from "@/components/professional/motion/pro-motion";

const STAGGER_MS = 32;
const MAX_STAGGER_INDEX = 10;

export interface ProSplitRevealProps {
  text: string;
  className?: string;
}

/**
 * Progressive-enhancement word-by-word vertical reveal for editorial titles.
 * - Text is visible by default on SSR and initial HTML; hidden only after
 *   `IntersectionObserver` is attached (`data-split-state="ready"`).
 * - Single `IntersectionObserver` per instance (`once`), zero GSAP, zero RAF.
 */
export function ProSplitReveal({ text, className }: ProSplitRevealProps) {
  const motionDisabled = useProMotionDisabled();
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
      { threshold: 0.15, rootMargin: "0px 0px -14% 0px" },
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
    return <span className={className}>{text}</span>;
  }

  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span
      ref={wrapperRef}
      className={className ? `pro-split-reveal ${className}` : "pro-split-reveal"}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, idx) => {
          const staggerIndex = Math.min(idx, MAX_STAGGER_INDEX);
          return (
            <Fragment key={`${idx}-${word}`}>
              {idx > 0 ? " " : ""}
              <span
                className="pro-split-word"
                style={{ transitionDelay: `${staggerIndex * STAGGER_MS}ms` }}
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
