"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";
import { useRpgExploration } from "@/components/rpg/rpg-exploration-provider";
import { headerNavItems, type PageSectionId } from "@/data/navigation";
import { WORLD_LOCATIONS } from "@/data/rpg-exploration";
import { setLocale } from "@/lib/i18n/locale-store";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";

const SCROLL_IDLE_RELEASE_MS = 140;
const SCROLL_LOCK_MAX_MS = 1400;
const SCROLL_KEYS = new Set([
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Home",
  "End",
  " ",
  "Spacebar",
]);

function isSectionId(value: string): value is PageSectionId {
  return headerNavItems.some((item) => item.id === value);
}

function isReducedMotionActive(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isNearPageBottom(): boolean {
  return (
    window.scrollY + window.innerHeight >=
    document.documentElement.scrollHeight - 24
  );
}

function pickMostVisibleSection(
  visible: Set<PageSectionId>,
): PageSectionId | null {
  if (visible.size === 0) return null;
  if (visible.size === 1) {
    const only = visible.values().next().value;
    return only ?? null;
  }

  // Match the IntersectionObserver band (-20% top, -55% bottom) to pick the
  // section occupying the largest share of the band rather than array order.
  const bandTop = window.innerHeight * 0.2;
  const bandBottom = window.innerHeight * 0.45;
  let bestId: PageSectionId | null = null;
  let bestOverlap = -1;

  for (const item of headerNavItems) {
    if (!visible.has(item.id)) continue;
    const el = document.getElementById(item.id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    const overlap = Math.max(
      0,
      Math.min(rect.bottom, bandBottom) - Math.max(rect.top, bandTop),
    );
    if (overlap > bestOverlap) {
      bestOverlap = overlap;
      bestId = item.id;
    }
  }

  return bestId;
}

/**
 * Tracks the active section via IntersectionObserver + passive bottom-of-page
 * check (for Contact on tall viewports), while locking active state during
 * programmatic smooth scrolling and updating the 4px HUD scroll bar via ref.
 */
function useWorldHud(progressRef: React.RefObject<HTMLDivElement | null>): {
  active: PageSectionId | null;
  scrolled: boolean;
  lockSection: (id: PageSectionId) => void;
} {
  const [active, setActive] = useState<PageSectionId | null>("home");
  const [scrolled, setScrolled] = useState(false);
  const lockedTargetRef = useRef<{ id: PageSectionId } | null>(null);
  const startLockRef = useRef<(id: PageSectionId) => void>(() => {});

  const lockSection = useCallback((id: PageSectionId) => {
    startLockRef.current(id);
  }, []);

  useEffect(() => {
    const visible = new Set<PageSectionId>();
    let idleTimer: number | null = null;
    let maxTimer: number | null = null;

    const clearLockTimers = () => {
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
        idleTimer = null;
      }
      if (maxTimer !== null) {
        window.clearTimeout(maxTimer);
        maxTimer = null;
      }
    };

    const syncActiveFromVisible = () => {
      if (isNearPageBottom()) {
        setActive((prev) => (prev === "contact" ? prev : "contact"));
        return;
      }
      const next = pickMostVisibleSection(visible);
      if (next) {
        setActive((prev) => (prev === next ? prev : next));
      }
    };

    const releaseLock = (shouldSync: boolean) => {
      if (!lockedTargetRef.current) {
        clearLockTimers();
        return;
      }
      lockedTargetRef.current = null;
      clearLockTimers();
      if (shouldSync) {
        syncActiveFromVisible();
      }
    };

    const scheduleIdleRelease = () => {
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
      }
      idleTimer = window.setTimeout(() => {
        releaseLock(true);
      }, SCROLL_IDLE_RELEASE_MS);
    };

    const startLock = (id: PageSectionId) => {
      setActive((prev) => (prev === id ? prev : id));

      if (isReducedMotionActive()) {
        lockedTargetRef.current = null;
        clearLockTimers();
        return;
      }

      lockedTargetRef.current = { id };
      clearLockTimers();
      // Start idle timer immediately so clicking the already-settled target
      // (where no scroll event fires) releases cleanly.
      scheduleIdleRelease();
      maxTimer = window.setTimeout(() => {
        releaseLock(true);
      }, SCROLL_LOCK_MAX_MS);
    };

    startLockRef.current = startLock;

    const syncFromHash = (fromHashChange: boolean) => {
      const hash = window.location.hash.slice(1);
      if (hash === "") {
        if (fromHashChange) {
          startLock("home");
        } else {
          setActive("home");
        }
        return;
      }
      if (isSectionId(hash)) {
        if (fromHashChange) {
          startLock(hash);
        } else {
          setActive(hash);
        }
      }
    };

    const updateScrollUi = () => {
      const bar = progressRef.current;
      if (bar) {
        const scrollable =
          document.documentElement.scrollHeight - window.innerHeight;
        const ratio =
          scrollable > 0
            ? Math.min(1, Math.max(0, window.scrollY / scrollable))
            : 0;
        bar.style.transform = `scaleX(${ratio})`;
      }
      const nextScrolled = window.scrollY > 16;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
    };

    const frame = window.requestAnimationFrame(() => {
      syncFromHash(false);
      updateScrollUi();
    });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (!isSectionId(id)) continue;
          if (entry.isIntersecting) {
            visible.add(id);
          } else {
            visible.delete(id);
          }
        }

        if (lockedTargetRef.current) return;

        const next = pickMostVisibleSection(visible);
        if (next) {
          setActive((prev) => (prev === next ? prev : next));
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: 0,
      },
    );

    for (const item of headerNavItems) {
      const section = document.getElementById(item.id);
      if (section) observer.observe(section);
    }

    const onScroll = () => {
      updateScrollUi();
      if (lockedTargetRef.current) {
        scheduleIdleRelease();
        return;
      }
      if (isNearPageBottom()) {
        setActive((prev) => (prev === "contact" ? prev : "contact"));
      }
    };

    const onScrollEnd = () => {
      if (lockedTargetRef.current) {
        releaseLock(true);
      }
    };

    const onManualTakeover = () => {
      if (lockedTargetRef.current) {
        releaseLock(true);
      }
    };

    const onKeyScroll = (event: KeyboardEvent) => {
      if (!lockedTargetRef.current) return;
      if (!SCROLL_KEYS.has(event.key)) return;
      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target.isContentEditable
        ) {
          return;
        }
        // Pressing Enter/Space on a link or button activates it rather than scrolling.
        if (
          (event.key === " " || event.key === "Spacebar") &&
          (tag === "A" ||
            tag === "BUTTON" ||
            target.getAttribute("role") === "button")
        ) {
          return;
        }
      }
      releaseLock(true);
    };

    const onHashChange = () => syncFromHash(true);

    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd, { passive: true });
    window.addEventListener("wheel", onManualTakeover, { passive: true });
    window.addEventListener("touchstart", onManualTakeover, { passive: true });
    window.addEventListener("keydown", onKeyScroll);
    window.addEventListener("resize", updateScrollUi, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(updateScrollUi);
      resizeObserver.observe(document.documentElement);
    }

    return () => {
      window.cancelAnimationFrame(frame);
      clearLockTimers();
      lockedTargetRef.current = null;
      startLockRef.current = () => {};
      observer.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("wheel", onManualTakeover);
      window.removeEventListener("touchstart", onManualTakeover);
      window.removeEventListener("keydown", onKeyScroll);
      window.removeEventListener("resize", updateScrollUi);
    };
  }, [progressRef]);

  return { active, scrolled, lockSection };
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { active, scrolled, lockSection } = useWorldHud(progressRef);
  const motionPaused = useGlobalMotionPaused();
  const { locale, t } = useTranslations();
  const { snapshot, openWorldMap } = useRpgExploration();
  const discoveredCount = snapshot.visitedSections.length;
  const totalLocations = WORLD_LOCATIONS.length;

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 border-b-2 ${
        motionPaused
          ? "transition-none"
          : "transition-[background-color,border-color,box-shadow] duration-200"
      } ${
        scrolled
          ? "border-turquoise/60 bg-deep-blue/95 backdrop-blur-md shadow-[0_4px_16px_var(--header-shadow-color)]"
          : "border-turquoise/35 bg-midnight-navy/75 backdrop-blur-sm"
      }`}
    >
      <div className="container-page flex h-16 items-center justify-between gap-gutter-md">
        <a
          href="#home"
          onClick={() => lockSection("home")}
          className="group inline-flex shrink-0 items-center gap-gutter-sm rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
        >
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-sm border-2 border-warm-cream bg-pixel-yellow font-display text-headline-md font-bold text-midnight-navy"
          >
            H
          </span>
          <span
            className={`font-display text-headline-md font-semibold text-warm-cream group-hover:text-pixel-yellow ${
              motionPaused ? "transition-none" : "transition-colors duration-120"
            }`}
          >
            HILMY.DEV
          </span>
        </a>

        <nav
          aria-label={t.header.primaryNavAria}
          className="hidden items-center gap-gutter-xs lg:flex"
        >
          {headerNavItems.map((item) => {
            const isActive = active === item.id;
            const isContactCta = item.id === "contact";

            let stateClass =
              "border border-transparent text-on-surface-variant hover:border-outline-variant/80 hover:bg-dark-teal/80 hover:text-warm-cream after:bg-turquoise/80 after:opacity-0 after:scale-x-75 hover:after:opacity-100 hover:after:scale-x-100";
            if (isContactCta) {
              stateClass = isActive
                ? "border border-warm-cream bg-pixel-yellow text-midnight-navy shadow-[2px_2px_0_0_var(--rpg-shadow-color)] after:bg-midnight-navy after:opacity-100 after:scale-x-100"
                : "border border-warm-cream bg-turquoise text-midnight-navy hover:bg-pixel-yellow after:bg-midnight-navy after:opacity-0 hover:after:opacity-100 after:scale-x-75 hover:after:scale-x-100";
            } else if (isActive) {
              stateClass =
                "border border-turquoise/85 bg-dark-teal/95 text-pixel-yellow after:bg-pixel-yellow after:opacity-100 after:scale-x-100";
            }

            const motionClass = motionPaused
              ? "transition-none after:transition-none"
              : "transition-[color,background-color,border-color,box-shadow] duration-150 after:transition-[opacity,transform] after:duration-150";

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => lockSection(item.id)}
                className={`relative rounded-sm px-2.5 xl:px-3 py-1.5 font-label text-label-md font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise after:pointer-events-none after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:origin-center ${motionClass} ${stateClass}`}
              >
                {t.header.navLabels[item.id]}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm">
          {/* Desktop Theme Switcher */}
          <div className="hidden lg:inline-flex">
            <ThemeSwitcher variant="desktop" />
          </div>

          {/* Desktop Language Switcher: EN | ID */}
          <div
            role="group"
            aria-label={t.header.languageGroupAria}
            className="hidden lg:inline-flex min-h-11 items-center rounded-sm border border-turquoise/60 bg-midnight-navy p-0.5"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              aria-label={t.header.switchToEnAria}
              className={`inline-flex min-h-9 items-center justify-center rounded-xs px-2 font-label text-[11px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
                motionPaused ? "transition-none" : "transition-colors duration-120"
              } ${
                locale === "en"
                  ? "bg-pixel-yellow text-midnight-navy"
                  : "text-on-surface-variant hover:text-warm-cream"
              }`}
            >
              EN
            </button>
            <span aria-hidden="true" className="text-outline-variant text-[10px] select-none px-0.5">
              |
            </span>
            <button
              type="button"
              onClick={() => setLocale("id")}
              aria-pressed={locale === "id"}
              aria-label={t.header.switchToIdAria}
              className={`inline-flex min-h-9 items-center justify-center rounded-xs px-2 font-label text-[11px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
                motionPaused ? "transition-none" : "transition-colors duration-120"
              } ${
                locale === "id"
                  ? "bg-pixel-yellow text-midnight-navy"
                  : "text-on-surface-variant hover:text-warm-cream"
              }`}
            >
              ID
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openWorldMap();
            }}
            aria-label={t.header.worldMapButtonAria(discoveredCount, totalLocations)}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-pixel-yellow/75 bg-midnight-navy px-2 sm:px-3 font-label text-label-sm font-semibold text-pixel-yellow hover:bg-pixel-yellow hover:text-midnight-navy cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise ${
              motionPaused ? "transition-none" : "transition-colors duration-120"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              shapeRendering="crispEdges"
              className="size-4 shrink-0"
              fill="none"
            >
              <path
                d="M2 3.5L6 2L10 3.5L14 2V12.5L10 14L6 12.5L2 14V3.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M6 2V12.5M10 3.5V14"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            <span className="hidden sm:inline">{t.header.worldMapDesktop}</span>
            <span className="sm:hidden">{t.header.worldMapMobile}</span>
            <span className="rounded-xs bg-dark-teal px-1.5 py-0.5 text-[11px] font-semibold text-turquoise">
              {discoveredCount}/{totalLocations}
            </span>
          </button>

          <button
            ref={buttonRef}
            type="button"
            aria-label={open ? t.header.closeMenuAria : t.header.openMenuAria}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="flex size-11 cursor-pointer items-center justify-center rounded-sm border-2 border-turquoise bg-dark-teal text-warm-cream rpg-shadow rpg-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise lg:hidden"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
            >
              {open ? (
                <path d="M5 5l10 10M15 5L5 15" />
              ) : (
                <path d="M3.5 6.5h13M3.5 10h13M3.5 13.5h13" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* World scroll progress bar */}
      <div
        className="navbar-scroll-track h-1 w-full overflow-hidden"
        aria-hidden="true"
      >
        <div
          ref={progressRef}
          style={{ transform: "scaleX(0)" }}
          className="navbar-scroll-fill h-full w-full origin-left"
        />
      </div>

      {/* Mobile HUD drawer */}
      <div
        id="mobile-menu"
        aria-hidden={!open}
        className={`absolute inset-x-0 top-full z-40 grid border-b-2 bg-midnight-navy/98 backdrop-blur-md shadow-[0_8px_24px_var(--header-shadow-color)] lg:hidden ${
          motionPaused
            ? "transition-none"
            : "transition-[grid-template-rows,opacity,visibility] duration-150 ease-out"
        } ${
          open
            ? "visible grid-rows-[1fr] border-outline-variant opacity-100"
            : "invisible pointer-events-none grid-rows-[0fr] border-transparent opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <nav
            aria-label={t.header.mobileNavAria}
            className="border-t-2 border-outline-variant px-page-margin py-gutter-md flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center justify-between gap-3 pb-gutter-sm border-b border-outline-variant/60">
              <span className="font-label text-label-sm text-turquoise uppercase">
                {t.header.themeGroupAria}
              </span>
              <ThemeSwitcher variant="mobile" onSelect={() => setOpen(false)} />
            </div>

            <div className="flex items-center justify-between gap-3 pb-gutter-sm border-b border-outline-variant/60">
              <span className="font-label text-label-sm text-turquoise uppercase">
                {t.header.languageGroupAria}
              </span>
              <div
                role="group"
                aria-label={t.header.languageGroupAria}
                className="inline-flex min-h-11 items-center rounded-sm border border-turquoise/60 bg-deep-blue p-0.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setLocale("en");
                    setOpen(false);
                  }}
                  aria-pressed={locale === "en"}
                  aria-label={t.header.switchToEnAria}
                  className={`inline-flex min-h-10 min-w-11 items-center justify-center rounded-xs px-2.5 font-label text-label-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
                    motionPaused ? "transition-none" : "transition-colors duration-120"
                  } ${
                    locale === "en"
                      ? "bg-pixel-yellow text-midnight-navy"
                      : "text-on-surface-variant hover:text-warm-cream"
                  }`}
                >
                  EN
                </button>
                <span
                  aria-hidden="true"
                  className="text-outline-variant text-[10px] select-none px-0.5"
                >
                  |
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLocale("id");
                    setOpen(false);
                  }}
                  aria-pressed={locale === "id"}
                  aria-label={t.header.switchToIdAria}
                  className={`inline-flex min-h-10 min-w-11 items-center justify-center rounded-xs px-2.5 font-label text-label-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
                    motionPaused ? "transition-none" : "transition-colors duration-120"
                  } ${
                    locale === "id"
                      ? "bg-pixel-yellow text-midnight-navy"
                      : "text-on-surface-variant hover:text-warm-cream"
                  }`}
                >
                  ID
                </button>
              </div>
            </div>

            <ul className="flex flex-col gap-gutter-xs">
              {headerNavItems.map((item) => {
                const isActive = active === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      aria-current={isActive ? "location" : undefined}
                      onClick={() => {
                        lockSection(item.id);
                        setOpen(false);
                      }}
                      className={`flex min-h-12 items-center justify-between rounded-sm border px-4 font-label text-label-md font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise ${
                        motionPaused ? "transition-none" : "transition-colors duration-120"
                      } ${
                        isActive
                          ? "border-turquoise bg-dark-teal text-pixel-yellow"
                          : "border-transparent text-on-surface-variant hover:border-outline-variant/80 hover:bg-dark-teal hover:text-warm-cream"
                      }`}
                    >
                      <span>{t.header.navLabels[item.id]}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="size-2 bg-pixel-yellow"
                        />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
