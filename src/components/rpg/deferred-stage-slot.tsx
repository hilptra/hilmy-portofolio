"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

let nearViewportObserver: IntersectionObserver | null = null;
const nearViewportCallbacks = new Map<Element, () => void>();

function getNearViewportObserver(): IntersectionObserver | null {
  if (
    typeof window === "undefined" ||
    typeof IntersectionObserver === "undefined"
  ) {
    return null;
  }

  if (!nearViewportObserver) {
    nearViewportObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const callback = nearViewportCallbacks.get(entry.target);
          if (callback) {
            nearViewportCallbacks.delete(entry.target);
            nearViewportObserver?.unobserve(entry.target);
            callback();
          }
        }
        if (nearViewportCallbacks.size === 0 && nearViewportObserver) {
          nearViewportObserver.disconnect();
          nearViewportObserver = null;
        }
      },
      { rootMargin: "240px 0px", threshold: 0 },
    );
  }

  return nearViewportObserver;
}

export function StageSlotPlaceholder({ className }: { className: string }) {
  return <div aria-hidden="true" className={className} />;
}

interface DeferredStageSlotProps {
  placeholderClassName: string;
  children: ReactNode;
}

/**
 * Shared near-viewport gate for decorative RPG hero/guardian stages below the fold.
 * Shares a single `IntersectionObserver` (`rootMargin: "240px 0px"`) across all six
 * stages and preserves exact layout box dimensions before and during dynamic load.
 */
export function DeferredStageSlot({
  placeholderClassName,
  children,
}: DeferredStageSlotProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    if (shouldMount) return;
    const node = sentinelRef.current;
    if (!node) return;

    const observer = getNearViewportObserver();
    if (!observer) {
      const timer = window.setTimeout(() => setShouldMount(true), 0);
      return () => window.clearTimeout(timer);
    }

    const handleIntersect = () => {
      setShouldMount(true);
    };

    nearViewportCallbacks.set(node, handleIntersect);
    observer.observe(node);

    return () => {
      nearViewportCallbacks.delete(node);
      if (nearViewportObserver) {
        nearViewportObserver.unobserve(node);
        if (nearViewportCallbacks.size === 0) {
          nearViewportObserver.disconnect();
          nearViewportObserver = null;
        }
      }
    };
  }, [shouldMount]);

  if (shouldMount) {
    return <>{children}</>;
  }

  return (
    <div
      ref={sentinelRef}
      aria-hidden="true"
      className={placeholderClassName}
    />
  );
}
