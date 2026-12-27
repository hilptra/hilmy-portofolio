"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useFinePointer } from "@/lib/motion/fine-pointer";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

const PREVIEW_WIDTH = 184;
const PREVIEW_FALLBACK_HEIGHT = 166;
const VIEWPORT_MARGIN = 12;
const KEYWORD_GAP = 12;

interface PreviewCoords {
  top: number;
  left: number;
  placement: "above" | "below";
}

function computePreviewCoords(
  triggerEl: HTMLElement,
  previewWidth: number,
  previewHeight: number,
): PreviewCoords {
  const rect = triggerEl.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const canPlaceAbove =
    rect.top >= previewHeight + KEYWORD_GAP + VIEWPORT_MARGIN;
  const placement: "above" | "below" = canPlaceAbove ? "above" : "below";

  const rawTop = canPlaceAbove
    ? rect.top - previewHeight - KEYWORD_GAP
    : rect.bottom + KEYWORD_GAP;
  const rawLeft = rect.left + rect.width * 0.5 - previewWidth * 0.42;

  const maxLeft = Math.max(
    VIEWPORT_MARGIN,
    vw - previewWidth - VIEWPORT_MARGIN,
  );
  const maxTop = Math.max(
    VIEWPORT_MARGIN,
    vh - previewHeight - VIEWPORT_MARGIN,
  );

  return {
    top: Math.round(Math.min(maxTop, Math.max(VIEWPORT_MARGIN, rawTop))),
    left: Math.round(Math.min(maxLeft, Math.max(VIEWPORT_MARGIN, rawLeft))),
    placement,
  };
}

export interface RpgKeywordEntry {
  phrase: string;
  imageSrc: string;
  caption: string;
  loreTag?: string;
}

/**
 * Splits plain Pixel RPG copy around matched phrases and wraps each matched
 * keyword in `RpgInteractiveKeyword` without altering the underlying text.
 */
export function renderRpgKeywords(
  text: string,
  entries: readonly RpgKeywordEntry[],
): ReactNode {
  if (entries.length === 0) return text;
  const escaped = entries.map((e) =>
    e.phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  const pattern = new RegExp(`(${escaped.join("|")})`);
  const parts = text.split(pattern);
  const entryMap = new Map(entries.map((e) => [e.phrase, e]));

  return parts.map((part, idx) => {
    const match = entryMap.get(part);
    if (!match) return part;
    return (
      <RpgInteractiveKeyword
        key={`${match.phrase}-${idx}`}
        imageSrc={match.imageSrc}
        caption={match.caption}
        loreTag={match.loreTag}
      >
        {part}
      </RpgInteractiveKeyword>
    );
  });
}

export interface RpgInteractiveKeywordProps {
  children: ReactNode;
  imageSrc: string;
  caption: string;
  loreTag?: string;
}

/**
 * Pixel RPG inline keyword with left-to-right pixel underline and an anchored,
 * lazy-mounted RPG lore preview card portaled into `.rpg-shell` (or parent `<dialog>`).
 */
export function RpgInteractiveKeyword({
  children,
  imageSrc,
  caption,
  loreTag,
}: RpgInteractiveKeywordProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const pointerInitiatedFocusRef = useRef(false);
  const openedByFocusWithoutPointerRef = useRef(false);
  const motionDisabled = useRpgMotionDisabled();
  const isFinePointer = useFinePointer();
  const previewId = useId();

  const [hasActivated, setHasActivated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [portalTarget, setPortalTarget] = useState<Element | null>(null);
  const [coords, setCoords] = useState<PreviewCoords>({
    top: 0,
    left: 0,
    placement: "above",
  });

  const computeAnchoredPosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === "undefined") return;

    const previewEl = previewRef.current;
    const measuredWidth = previewEl?.offsetWidth || PREVIEW_WIDTH;
    const measuredHeight = previewEl?.offsetHeight || PREVIEW_FALLBACK_HEIGHT;
    setCoords(computePreviewCoords(el, measuredWidth, measuredHeight));
  }, []);

  useLayoutEffect(() => {
    if (!isOpen || !hasActivated) return;
    const triggerEl = triggerRef.current;
    const previewEl = previewRef.current;
    if (!triggerEl || !previewEl || typeof window === "undefined") return;

    const measuredWidth = previewEl.offsetWidth || PREVIEW_WIDTH;
    const measuredHeight = previewEl.offsetHeight || PREVIEW_FALLBACK_HEIGHT;
    const next = computePreviewCoords(triggerEl, measuredWidth, measuredHeight);
    previewEl.style.top = `${next.top}px`;
    previewEl.style.left = `${next.left}px`;
  }, [hasActivated, isOpen]);

  const openPreview = useCallback(() => {
    const el = triggerRef.current;
    if (el && typeof document !== "undefined") {
      setPortalTarget(
        el.closest("dialog") ??
          document.querySelector(".rpg-shell") ??
          document.body,
      );
    }
    computeAnchoredPosition();
    setHasActivated(true);
    setIsOpen(true);
  }, [computeAnchoredPosition]);

  const closePreview = useCallback(() => {
    openedByFocusWithoutPointerRef.current = false;
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closePreview();
        triggerRef.current?.focus();
      }
    };

    const onScroll = () => {
      closePreview();
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && triggerRef.current?.contains(target)) {
        return;
      }
      closePreview();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [closePreview, isOpen]);

  const transitionStyle = motionDisabled
    ? "transition-none"
    : "transition-[opacity,transform,visibility] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)]";

  const closedTransform =
    coords.placement === "above"
      ? "translate3d(0, 6px, 0) scale(0.96)"
      : "translate3d(0, -6px, 0) scale(0.96)";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={hasActivated ? previewId : undefined}
        data-open={isOpen ? "true" : "false"}
        onPointerDown={() => {
          pointerInitiatedFocusRef.current = true;
          openedByFocusWithoutPointerRef.current = false;
        }}
        onPointerCancel={() => {
          pointerInitiatedFocusRef.current = false;
          openedByFocusWithoutPointerRef.current = false;
        }}
        onMouseEnter={() => {
          if (isFinePointer) openPreview();
        }}
        onMouseLeave={() => {
          if (isFinePointer) closePreview();
        }}
        onFocus={() => {
          if (pointerInitiatedFocusRef.current) {
            pointerInitiatedFocusRef.current = false;
            return;
          }
          if (!isOpen) {
            openedByFocusWithoutPointerRef.current = true;
            openPreview();
          }
        }}
        onBlur={() => {
          pointerInitiatedFocusRef.current = false;
          closePreview();
        }}
        onClick={(event) => {
          pointerInitiatedFocusRef.current = false;
          const justOpenedByFocus = openedByFocusWithoutPointerRef.current;
          openedByFocusWithoutPointerRef.current = false;
          if (justOpenedByFocus && event.detail !== 0) {
            return;
          }
          if (!isFinePointer || event.detail === 0) {
            if (isOpen) {
              closePreview();
            } else {
              openPreview();
            }
          }
        }}
        className="rpg-keyword cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise rounded-xs"
      >
        {children}
      </button>

      {hasActivated &&
        portalTarget &&
        createPortal(
          <div
            ref={previewRef}
            id={previewId}
            aria-hidden="true"
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${PREVIEW_WIDTH}px`,
              transform: isOpen
                ? "translate3d(0, 0, 0) scale(1)"
                : motionDisabled
                  ? "none"
                  : closedTransform,
            }}
            className={`pointer-events-none fixed z-50 overflow-hidden rounded-sm border-2 border-turquoise bg-midnight-navy p-1.5 rpg-shadow ${transitionStyle} ${
              isOpen ? "visible opacity-100" : "invisible opacity-0"
            }`}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xs border border-outline-variant bg-deep-blue">
              <Image
                src={imageSrc}
                alt=""
                fill
                sizes="184px"
                className="object-cover"
              />
            </div>
            <div className="pt-1.5 pb-0.5 px-0.5 flex flex-col gap-0.5">
              <span className="font-label text-[10px] font-semibold uppercase tracking-[0.08em] text-pixel-yellow truncate">
                {caption}
              </span>
              {loreTag && (
                <span className="font-label text-[9px] uppercase tracking-[0.06em] text-turquoise truncate">
                  {loreTag}
                </span>
              )}
            </div>
          </div>,
          portalTarget,
        )}
    </>
  );
}
