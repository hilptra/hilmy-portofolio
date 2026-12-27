"use client";

import { useCopyEmail } from "@/components/contact/use-copy-email";
import { useTranslations } from "@/lib/i18n/use-translations";

interface CopyEmailButtonProps {
  email: string;
}

export function CopyEmailButton({ email }: CopyEmailButtonProps) {
  const { t } = useTranslations();
  const { status, handleCopy } = useCopyEmail(email);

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
