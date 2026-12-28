"use client";

import { useEffect, useRef, useState } from "react";
import { useRpgMagnetic } from "@/components/rpg/motion/use-rpg-magnetic";
import { useRpgTilt } from "@/components/rpg/motion/use-rpg-tilt";
import { useTranslations } from "@/lib/i18n/use-translations";

interface PortalCtaProps {
  href: string;
  onChargeChange?: (charged: boolean) => void;
}

/**
 * Stitch Portal CTA (`#portal-cta-btn`) with temporary "Opening Portal..."
 * feedback (1200ms) while preserving native `mailto:` navigation.
 */
export function PortalCta({ href, onChargeChange }: PortalCtaProps) {
  const { t } = useTranslations();
  const [opening, setOpening] = useState(false);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const timerRef = useRef<number | null>(null);

  useRpgTilt(linkRef, { highlightOnly: true });
  useRpgMagnetic(linkRef, { strength: 5 });

  useEffect(() => {
    return () => {
      onChargeChange?.(false);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [onChargeChange]);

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
      ref={linkRef}
      id="portal-cta-btn"
      data-cursor="WARP"
      href={href}
      onClick={handleClick}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") {
          onChargeChange?.(true);
        }
      }}
      onPointerLeave={() => onChargeChange?.(false)}
      onFocus={() => onChargeChange?.(true)}
      onBlur={() => onChargeChange?.(false)}
      className="inline-flex min-h-12 items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-sm bg-turquoise text-midnight-navy border-2 border-warm-cream rpg-shadow rpg-btn-press rpg-tilt-card hover:bg-pixel-yellow transition-colors duration-120"
    >
      <span aria-hidden="true" className="rpg-tilt-highlight" />
      <span className="font-label text-label-lg font-semibold">
        {opening ? t.contact.openingPortal : t.contact.startConversation}
      </span>
      <span aria-hidden="true">↗</span>
    </a>
  );
}
