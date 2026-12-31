"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CopyEmailStatus = "idle" | "copied" | "error";

/**
 * Manages clipboard write + timed status reset safely without leaking timers on unmount.
 */
export function useCopyEmail(email: string): {
  status: CopyEmailStatus;
  handleCopy: () => Promise<void>;
} {
  const [status, setStatus] = useState<CopyEmailStatus>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const scheduleReset = useCallback((delayMs: number) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setStatus("idle");
      timerRef.current = null;
    }, delayMs);
  }, []);

  const handleCopy = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard?.writeText
    ) {
      setStatus("error");
      scheduleReset(3500);
      return;
    }

    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
      scheduleReset(2500);
    } catch {
      setStatus("error");
      scheduleReset(3500);
    }
  }, [email, scheduleReset]);

  return { status, handleCopy };
}
