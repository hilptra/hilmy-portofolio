"use client";

import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";
import { usePortfolioTheme } from "@/lib/theme/theme-store";
import type { DialogMessage } from "./assistant-dialog";
import { CompanionSprite } from "./companion-sprite";

const AssistantDialog = dynamic(
  () => import("./assistant-dialog").then((mod) => mod.AssistantDialog),
  { ssr: false },
);

const preloadAssistantDialog = () => {
  void import("./assistant-dialog");
};

/**
 * Stationary Floating Pixel RPG AI Companion anchored at the lower-left corner
 * (opposite `FloatingIronMan` at lower-right). Automatically shifts upward
 * when RPG exploration toasts appear so nothing overlaps across viewports.
 */
export function AssistantCompanion() {
  const theme = usePortfolioTheme();
  const { t } = useTranslations();
  const motionDisabled = useRpgMotionDisabled();

  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [toastOffsetPx, setToastOffsetPx] = useState(0);
  const [messages, setMessages] = useState<readonly DialogMessage[]>([]);

  const handleHide = useCallback(() => {
    setOpen(false);
  }, []);

  // Avoid collision with the lower-left RPG toast stack rendered via Portal
  useEffect(() => {
    let resizeObserver: ResizeObserver | null = null;

    const syncToastClearance = () => {
      const toastStack = document.body.querySelector<HTMLElement>(
        'div[aria-live="polite"].fixed.bottom-3',
      );
      if (!toastStack) {
        setToastOffsetPx(0);
        return;
      }

      const updateHeight = () => {
        const rect = toastStack.getBoundingClientRect();
        setToastOffsetPx(rect.height > 0 ? Math.ceil(rect.height) + 12 : 0);
      };

      updateHeight();
      resizeObserver?.disconnect();
      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(updateHeight);
        resizeObserver.observe(toastStack);
      }
    };

    syncToastClearance();

    const mutationObserver = new MutationObserver(() => {
      syncToastClearance();
    });
    mutationObserver.observe(document.body, { childList: true });

    return () => {
      mutationObserver.disconnect();
      resizeObserver?.disconnect();
    };
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        data-cursor="TALK"
        onClick={() => {
          setHasOpened(true);
          setOpen((prev) => !prev);
        }}
        onMouseEnter={() => {
          preloadAssistantDialog();
          setHovered(true);
        }}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => {
          preloadAssistantDialog();
          setHovered(true);
        }}
        onBlur={() => setHovered(false)}
        aria-label={t.assistant.triggerAria}
        aria-controls="assistant-chat-panel"
        aria-expanded={open}
        style={
          toastOffsetPx > 0
            ? { transform: `translate3d(0, -${toastOffsetPx}px, 0)` }
            : undefined
        }
        className={`fixed left-4 bottom-5 sm:left-6 sm:bottom-7 z-45 inline-flex min-w-14 min-h-14 touch-manipulation flex-col items-center justify-center rounded-sm p-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
          motionDisabled ? "" : "transition-transform duration-150"
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-full left-0 mb-2 w-max whitespace-nowrap rounded-xs border-2 border-turquoise bg-midnight-navy px-2.5 py-1 font-label text-label-sm text-turquoise rpg-shadow ${
            motionDisabled
              ? ""
              : "transition-[opacity,transform] duration-150"
          } ${
            hovered && !open
              ? "opacity-100 translate-y-0"
              : motionDisabled
                ? "opacity-0"
                : "opacity-0 translate-y-1"
          }`}
        >
          {t.assistant.triggerBadge}
        </span>

        <span
          className={`inline-flex items-center justify-center rounded-sm border-2 border-turquoise/85 bg-deep-blue/90 p-1 rpg-shadow ${
            motionDisabled || open ? "" : "animate-float-slow"
          }`}
        >
          <CompanionSprite theme={theme} className="w-10 h-10 sm:w-11 sm:h-11" />
        </span>
      </button>

      {hasOpened && (
        <AssistantDialog
          open={open}
          onMinimize={handleHide}
          onClose={handleHide}
          theme={theme}
          motionDisabled={motionDisabled}
          toastOffsetPx={toastOffsetPx}
          triggerRef={triggerRef}
          messages={messages}
          setMessages={setMessages}
        />
      )}
    </>
  );
}
