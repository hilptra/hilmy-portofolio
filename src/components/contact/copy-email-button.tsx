"use client";

import { useEffect, useRef, useState } from "react";
import { getProfessionalUi } from "@/data/professional/ui";
import { useLocale } from "@/lib/i18n/locale-store";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";

type CopyState = "idle" | "copied" | "error";

interface CopyEmailButtonProps {
  email: string;
  variant?: "rpg" | "professional";
}

export function CopyEmailButton({
  email,
  variant = "rpg",
}: CopyEmailButtonProps) {
  const { t } = useTranslations();
  const locale = useLocale();
  const proUi = getProfessionalUi(locale);
  const globalMotionPaused = useGlobalMotionPaused();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [status, setStatus] = useState<CopyState>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia(MOTION_ALLOWED_QUERY);
    const sync = () => setReducedMotion(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const proMotionPaused = globalMotionPaused || reducedMotion;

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

  if (variant === "professional") {
    const proLabel =
      status === "copied"
        ? proUi.contact.copied
        : status === "error"
          ? proUi.contact.copyFailed
          : proUi.contact.copyEmail;

    const proTransition = proMotionPaused
      ? "transition-none"
      : "transition-[color,background-color,border-color] duration-200 ease-out";

    return (
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`${proUi.contact.copyEmail}: ${email}`}
          className={`inline-flex min-h-12 items-center justify-center gap-2 border border-[var(--pro-hairline-strong)] bg-[var(--pro-surface-1)] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pro-ivory)] hover:border-[var(--pro-lime)] hover:text-[var(--pro-lime)] cursor-pointer ${proTransition}`}
        >
          <span>{proLabel}</span>
        </button>

        <span
          role="status"
          aria-live="polite"
          className={`font-mono text-xs ${
            status === "copied"
              ? "text-[var(--pro-lime)]"
              : status === "error"
                ? "text-[var(--pro-signal)]"
                : "sr-only"
          }`}
        >
          {status === "copied"
            ? proUi.contact.copied
            : status === "error"
              ? proUi.contact.copyFailed
              : ""}
        </span>
      </div>
    );
  }

  const label =
    status === "copied"
      ? t.contact.copied
      : status === "error"
        ? t.contact.copyFailed
        : t.contact.copyEmail;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={t.contact.copyEmailAria(email, status === "copied")}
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
          ? t.contact.copiedStatus
          : status === "error"
            ? t.contact.copyFailedStatus
            : ""}
      </span>
    </div>
  );
}
