"use client";

import { useEffect, useRef, useState } from "react";

type CopyState = "idle" | "copied" | "error";

interface CopyEmailButtonProps {
  email: string;
}

export function CopyEmailButton({ email }: CopyEmailButtonProps) {
  const [status, setStatus] = useState<CopyState>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function scheduleReset(delayMs: number) {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setStatus("idle");
      timerRef.current = null;
    }, delayMs);
  }

  async function handleCopy() {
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
  }

  const label =
    status === "copied"
      ? "Copied"
      : status === "error"
        ? "Copy Failed"
        : "Copy Email";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={
          status === "copied"
            ? `${email} copied to clipboard`
            : `Copy email address ${email}`
        }
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-deep-blue border-2 border-pixel-yellow px-5 font-label text-label-md text-warm-cream rpg-shadow rpg-btn-press transition-colors duration-120 hover:bg-pixel-yellow hover:text-midnight-navy cursor-pointer"
      >
        <span>{label}</span>
      </button>

      <span
        role="status"
        aria-live="polite"
        className="font-label text-label-sm text-on-surface-variant"
      >
        {status === "copied"
          ? "Email copied to clipboard."
          : status === "error"
            ? "Clipboard unavailable — use the email link."
            : ""}
      </span>
    </div>
  );
}
