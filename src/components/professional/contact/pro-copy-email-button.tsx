"use client";

import { useCopyEmail } from "@/components/contact/use-copy-email";
import { useProMotionDisabled } from "@/components/professional/motion/pro-motion";
import { getProfessionalUi } from "@/data/professional/ui";
import { useLocale } from "@/lib/i18n/locale-store";

interface ProCopyEmailButtonProps {
  email: string;
}

/**
 * Professional Mode clipboard button isolated from the RPG `UI_DICTIONARY`
 * so `/professional` never pulls `src/data/i18n/ui.ts` into its client bundle.
 */
export function ProCopyEmailButton({ email }: ProCopyEmailButtonProps) {
  const locale = useLocale();
  const proUi = getProfessionalUi(locale);
  const motionPaused = useProMotionDisabled();
  const { status, handleCopy } = useCopyEmail(email);

  const label =
    status === "copied"
      ? proUi.contact.copied
      : status === "error"
        ? proUi.contact.copyFailed
        : proUi.contact.copyEmail;

  const transitionClass = motionPaused
    ? "transition-none"
    : "transition-[color,background-color,border-color] duration-200 ease-out";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`${proUi.contact.copyEmail}: ${email}`}
        className={`inline-flex min-h-12 items-center justify-center gap-2 border border-[var(--pro-hairline-strong)] bg-[var(--pro-surface-1)] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pro-ivory)] hover:border-[var(--pro-lime)] hover:text-[var(--pro-lime)] cursor-pointer ${transitionClass}`}
      >
        <span>{label}</span>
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
