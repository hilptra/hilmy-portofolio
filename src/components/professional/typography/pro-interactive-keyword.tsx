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
import {
  useFinePointer,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";

const PREVIEW_WIDTH = 176;
const PREVIEW_FALLBACK_HEIGHT = 160;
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

export interface InteractiveKeywordEntry {
  phrase: string;
  imageSrc: string;
  caption?: string;
}

/**
 * Splits plain editorial copy around matched phrases and wraps each first match
 * in `ProInteractiveKeyword` without altering the underlying copy.
 */
export function renderInteractiveKeywords(
  text: string,
  entries: readonly InteractiveKeywordEntry[],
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
      <ProInteractiveKeyword
        key={`${match.phrase}-${idx}`}
        imageSrc={match.imageSrc}
        caption={match.caption}
      >
        {part}
      </ProInteractiveKeyword>
    );
  });
}

export interface ProInteractiveKeywordProps {
  children: ReactNode;
  imageSrc: string;
  caption?: string;
}

/**
 * Editorial inline keyword that highlights on hover/focus with a left-to-right
 * CSS transform underline and lazy-mounts a stationary floating image preview.
 */
export function ProInteractiveKeyword({
  children,
  imageSrc,
  caption,
}: ProInteractiveKeywordProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const pointerInitiatedFocusRef = useRef(false);
  const openedByFocusWithoutPointerRef = useRef(false);
  const motionDisabled = useProMotionDisabled();
  const isFinePointer = useFinePointer();
  const previewId = useId();

  const [hasActivated, setHasActivated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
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
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const onScroll = () => {
      setIsOpen(false);
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen]);

  const portalTarget =
    typeof document !== "undefined"
      ? (document.querySelector(".pro-shell") ?? document.body)
      : null;

  const transitionStyle = motionDisabled
    ? "transition-none"
    : "transition-[opacity,transform,visibility] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]";

  const closedTransform =
    coords.placement === "above"
      ? "translate3d(0, 6px, 0) scale(0.96)"
      : "translate3d(0, -6px, 0) scale(0.96)";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        data-cursor="view"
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
        className="pro-keyword cursor-pointer"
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
            className={`pointer-events-none fixed z-50 overflow-hidden border border-[var(--pro-hairline-strong)] bg-[var(--pro-surface-1)] p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.52)] ${transitionStyle} ${
              isOpen ? "visible opacity-100" : "invisible opacity-0"
            }`}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--pro-near-black)]">
              <Image
                src={imageSrc}
                alt=""
                fill
                sizes="176px"
                className="object-cover"
              />
            </div>
            {caption && (
              <div className="pt-1.5 pb-0.5 px-0.5 flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--pro-lime)] truncate">
                  {caption}
                </span>
              </div>
            )}
          </div>,
          portalTarget,
        )}
    </>
  );
}
