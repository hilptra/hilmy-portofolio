"use client";

import {
  memo,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import {
  HERO_SPRITES,
  HERO_SPRITE_KEYS,
  HERO_SPRITE_STATES,
  type HeroSpriteState,
} from "./hero-sprites";
import { useTranslations } from "@/lib/i18n/use-translations";
import { PixelSprite } from "./pixel-sprite";

interface SpriteSheetModalProps {
  open: boolean;
  onClose: () => void;
}

const SpriteSheetContent = memo(function SpriteSheetContent({
  onClose,
}: {
  onClose: () => void;
}) {
  const { t } = useTranslations();
  const [activeState, setActiveState] = useState<HeroSpriteState>("idle");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleTabKeyDown(
    index: number,
    event: KeyboardEvent<HTMLButtonElement>,
  ) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex =
      (index + delta + HERO_SPRITE_STATES.length) % HERO_SPRITE_STATES.length;
    setActiveState(HERO_SPRITE_STATES[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="flex max-h-[85dvh] flex-col gap-gutter-md overflow-y-auto p-5 sm:p-gutter-lg">
      <header className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div>
          <span className="font-label text-label-sm text-pixel-yellow">
            {t.hero.spriteModalSubtitle}
          </span>
          <h2
            id="sprite-modal-title"
            className="font-display text-display-md text-warm-cream"
          >
            {t.hero.spriteModalTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t.hero.closeSpriteModalAria}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-sm bg-deep-blue text-warm-cream border-2 border-outline-variant hover:border-pixel-yellow transition-colors duration-120 cursor-pointer"
        >
          ✕
        </button>
      </header>

      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div
            className="inline-flex flex-wrap gap-gutter-xs"
            role="tablist"
            aria-label={t.hero.spriteStateTablistAria}
          >
            {HERO_SPRITE_STATES.map((state, idx) => {
              const isSelected = activeState === state;
              return (
                <button
                  key={state}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  tabIndex={isSelected ? 0 : -1}
                  aria-selected={isSelected}
                  onClick={() => setActiveState(state)}
                  onKeyDown={(event) => handleTabKeyDown(idx, event)}
                  className={`min-h-11 min-w-11 lg:min-h-9 px-2.5 py-1 rounded-xs font-label text-label-sm transition-colors duration-120 cursor-pointer ${
                    isSelected
                      ? "bg-pixel-yellow text-midnight-navy font-semibold"
                      : "bg-deep-blue text-warm-cream border border-outline-variant hover:border-turquoise"
                  }`}
                >
                  {state.toUpperCase()}
                </button>
              );
            })}
          </div>

          <span className="font-label text-label-sm text-on-surface-variant">
            Multi-frame sprite sheets · 16×16 crispEdges
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-gutter-sm">
          {HERO_SPRITE_KEYS.map((key) => {
            const hero = HERO_SPRITES[key];
            const stateLabel =
              activeState === "special"
                ? hero.action
                : activeState.toUpperCase();

            return (
              <div
                key={key}
                className="rounded-sm bg-deep-blue border border-turquoise/50 p-gutter-sm flex flex-col items-center gap-2"
              >
                <PixelSprite
                  hero={key}
                  state={activeState}
                  frame={1}
                  className="w-12 h-12"
                />
                <span className="font-headline text-body-sm font-semibold text-warm-cream">
                  {hero.name}
                </span>
                <span className="font-label text-label-sm text-pixel-yellow">
                  {stateLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <footer className="pt-gutter-md border-t border-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
        <span className="font-body text-body-sm text-on-surface-variant">
          Click any sprite in the world to trigger its signature action.
        </span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-11 items-center px-gutter-md py-2 rounded-sm bg-turquoise text-midnight-navy border-2 border-warm-cream font-label text-label-md font-semibold hover:bg-pixel-yellow transition-colors duration-120 cursor-pointer"
        >
          Close Inspector
        </button>
      </footer>
    </div>
  );
});

/**
 * Reusable Stitch Sprite Sheet & Animation States modal (`#sprite-sheet-modal`).
 * Displays all thirteen 16x16 pixel-art characters across IDLE, WALK, RUN, JUMP,
 * SPECIAL, and REACT states using the shared PixelSprite renderer.
 */
export const SpriteSheetModal = memo(function SpriteSheetModal({
  open,
  onClose,
}: SpriteSheetModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!open) {
      if (dialog.open) {
        dialog.close();
      }
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    // Compensate scrollbar width & pause background CSS animations while modal
    // is in the top layer so the compositor does not re-blend animated layers.
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    document.body.classList.add("sprite-modal-open");

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      document.body.classList.remove("sprite-modal-open");
    };
  }, [open]);

  function handleDialogClose() {
    onClose();
    previousFocusRef.current?.focus();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleDialogClose}
      onClick={handleBackdropClick}
      aria-labelledby="sprite-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-3xl rounded bg-dark-teal text-warm-cream border-2 border-turquoise rpg-shadow-lg p-0 backdrop:bg-midnight-navy/80"
    >
      {open && <SpriteSheetContent onClose={onClose} />}
    </dialog>
  );
});
