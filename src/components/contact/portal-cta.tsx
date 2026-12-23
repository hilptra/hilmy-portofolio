"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "@/lib/i18n/use-translations";

interface PortalCtaProps {
  href: string;
}

/**
 * Stitch Portal CTA (`#portal-cta-btn`) with temporary "Opening Portal..."
 * feedback (1200ms) while preserving native `mailto:` navigation.
 */
export function PortalCta({ href }: PortalCtaProps) {
  const { t } = useTranslations();
  const [opening, setOpening] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function handleClick() {
    setOpening(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setOpening(false);
      timerRef.current = null;
    }, 1200);
  }

  return (
    <a
      id="portal-cta-btn"
      href={href}
      onClick={handleClick}
      className="inline-flex min-h-12 items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-sm bg-turquoise text-midnight-navy border-2 border-warm-cream rpg-shadow rpg-btn-press hover:bg-pixel-yellow transition-colors duration-120"
    >
      <span className="font-label text-label-lg font-semibold">
        {opening ? t.contact.openingPortal : t.contact.startConversation}
      </span>
      <span aria-hidden="true">↗</span>
    </a>
  );
}
