"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";
import { useRpgMagnetic } from "@/components/rpg/motion/use-rpg-magnetic";
import {
  useIsRealmActive,
  useRpgActiveSection,
  useRpgExplorationActions,
} from "@/components/rpg/rpg-exploration-provider";
import { getWorldLocations } from "@/data/i18n/rpg-content";
import { headerNavItems, type SectionId } from "@/data/navigation";
import { setLocale } from "@/lib/i18n/locale-store";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import { useVisitedSectionCount } from "@/lib/rpg/exploration-store";

/**
 * Updates the 4px HUD scroll bar via ref and tracks sticky header elevation.
 * Coalesces scroll/resize/ResizeObserver events to at most one RAF flush per frame
 * and caches scrollable height while ResizeObserver is active.
 */
function useWorldScrollProgress(
  progressRef: React.RefObject<HTMLDivElement | null>,
): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let disposed = false;
    let rafId = 0;
    let cachedScrollable: number | null = null;
    let hasResizeObserver = false;

    const flushScrollUi = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const scrollable =
        hasResizeObserver && cachedScrollable !== null
          ? cachedScrollable
          : document.documentElement.scrollHeight - window.innerHeight;
      if (hasResizeObserver) {
        cachedScrollable = scrollable;
      }

      const bar = progressRef.current;
      if (bar) {
        const ratio =
          scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0;
        bar.style.transform = `scaleX(${ratio})`;
      }
      const nextScrolled = scrollY > 16;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
    };

    const scheduleScrollUi = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(flushScrollUi);
    };

    const invalidateAndSchedule = () => {
      cachedScrollable = null;
      scheduleScrollUi();
    };

    scheduleScrollUi();
    window.addEventListener("scroll", scheduleScrollUi, { passive: true });
    window.addEventListener("resize", invalidateAndSchedule, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      hasResizeObserver = true;
      resizeObserver = new ResizeObserver(invalidateAndSchedule);
      resizeObserver.observe(document.documentElement);
      if (document.body) {
        resizeObserver.observe(document.body);
      }
    }

    if ("fonts" in document && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!disposed) {
          invalidateAndSchedule();
        }
      });
    }

    return () => {
      disposed = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", scheduleScrollUi);
      window.removeEventListener("resize", invalidateAndSchedule);
    };
  }, [progressRef]);

  return scrolled;
}

const HeaderBrand = memo(function HeaderBrand() {
  const { lockRealm } = useRpgExplorationActions();
  const motionPaused = useGlobalMotionPaused();

  return (
    <a
      href="#home"
      onClick={() => lockRealm("home")}
      className="group inline-flex min-h-11 shrink-0 items-center gap-gutter-sm rounded-sm 2xl:mr-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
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
  );
});

const DesktopNavLink = memo(function DesktopNavLink({
  id,
  label,
  motionPaused,
}: {
  id: SectionId;
  label: string;
  motionPaused: boolean;
}) {
  const isActive = useIsRealmActive(id);
  const { lockRealm } = useRpgExplorationActions();
  const isContact = id === "contact";

  let stateClass =
    "text-on-surface-variant hover:text-warm-cream after:bg-turquoise/80 after:opacity-0 after:scale-x-75 hover:after:opacity-100 hover:after:scale-x-100";
  if (isActive) {
    stateClass =
      "text-pixel-yellow font-semibold after:bg-pixel-yellow after:opacity-100 after:scale-x-100";
  } else if (isContact) {
    stateClass =
      "text-turquoise hover:text-pixel-yellow after:bg-pixel-yellow after:opacity-0 hover:after:opacity-100 after:scale-x-75 hover:after:scale-x-100";
  }

  const motionClass = motionPaused
    ? "transition-none after:transition-none"
    : "transition-colors duration-150 after:transition-[opacity,transform] after:duration-150";

  return (
    <a
      href={`#${id}`}
      aria-current={isActive ? "location" : undefined}
      onClick={() => lockRealm(id)}
      className={`relative rounded-xs px-1.5 2xl:px-3 py-1.5 font-sans text-[13px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise after:pointer-events-none after:absolute after:inset-x-1.5 2xl:after:inset-x-2.5 after:bottom-0 after:h-0.5 after:origin-center ${motionClass} ${stateClass}`}
    >
      {label}
    </a>
  );
});

const DesktopPrimaryNav = memo(function DesktopPrimaryNav() {
  const { t } = useTranslations();
  const motionPaused = useGlobalMotionPaused();

  return (
    <nav
      aria-label={t.header.primaryNavAria}
      className="hidden items-center gap-0.5 2xl:gap-2 xl:flex"
    >
      {headerNavItems.map((item) => (
        <DesktopNavLink
          key={item.id}
          id={item.id}
          label={t.header.navLabels[item.id]}
          motionPaused={motionPaused}
        />
      ))}
    </nav>
  );
});

const TabletActiveRealmButton = memo(function TabletActiveRealmButton() {
  const activeSection = useRpgActiveSection();
  const { openWorldMap } = useRpgExplorationActions();
  const { locale, t } = useTranslations();
  const motionPaused = useGlobalMotionPaused();

  const worldLocations = getWorldLocations(locale);
  const activeRealmLocation =
    worldLocations.find((loc) => loc.id === activeSection) ?? worldLocations[0];

  if (!activeRealmLocation) return null;

  return (
    <button
      type="button"
      onClick={openWorldMap}
      aria-label={t.rpg.realmPositionAria(
        activeRealmLocation.code,
        activeRealmLocation.name,
      )}
      className={`hidden md:inline-flex xl:hidden min-h-11 items-center gap-2 rounded-xs border border-outline-variant/80 bg-deep-blue/90 px-2.5 py-1 font-label text-label-sm text-warm-cream hover:border-turquoise cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise ${
        motionPaused ? "transition-none" : "transition-colors duration-120"
      }`}
    >
      <span aria-hidden="true" className="size-1.5 bg-pixel-yellow shrink-0" />
      <span className="text-turquoise">{activeRealmLocation.code}</span>
      <span className="truncate max-w-44">{activeRealmLocation.name}</span>
    </button>
  );
});

const WorldMapHeaderButton = memo(function WorldMapHeaderButton({
  onBeforeOpen,
}: {
  onBeforeOpen: () => void;
}) {
  const worldMapBtnRef = useRef<HTMLButtonElement>(null);
  useRpgMagnetic(worldMapBtnRef, { strength: 4 });

  const { openWorldMap } = useRpgExplorationActions();
  const discoveredCount = useVisitedSectionCount();
  const { locale, t } = useTranslations();
  const motionPaused = useGlobalMotionPaused();
  const totalLocations = getWorldLocations(locale).length;

  return (
    <button
      ref={worldMapBtnRef}
      type="button"
      onClick={() => {
        onBeforeOpen();
        openWorldMap();
      }}
      aria-label={t.header.worldMapButtonAria(discoveredCount, totalLocations)}
      className={`inline-flex min-h-11 xl:min-h-9 items-center gap-1.5 rounded-sm border border-pixel-yellow/75 bg-midnight-navy px-2 sm:px-2.5 font-label text-label-sm font-semibold text-pixel-yellow hover:bg-pixel-yellow hover:text-midnight-navy cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise ${
        motionPaused ? "transition-none" : "transition-colors duration-120"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className="size-3.5 shrink-0"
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
  );
});

const DesktopUtilityControls = memo(function DesktopUtilityControls({
  open,
  buttonRef,
  onToggleMenu,
  onCloseMenu,
}: {
  open: boolean;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
}) {
  const { locale, t } = useTranslations();
  const motionPaused = useGlobalMotionPaused();

  return (
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 2xl:gap-2.5 2xl:ml-4">
      {/* Desktop Theme Switcher */}
      <div className="hidden xl:inline-flex">
        <ThemeSwitcher variant="desktop" />
      </div>

      {/* Desktop Language Switcher: EN / ID */}
      <div
        role="group"
        aria-label={t.header.languageGroupAria}
        className="hidden xl:inline-flex min-h-9 items-center gap-0.5 rounded-sm border border-outline-variant/80 bg-midnight-navy p-0.5"
      >
        <button
          type="button"
          onClick={() => setLocale("en")}
          aria-pressed={locale === "en"}
          aria-label={t.header.switchToEnAria}
          className={`inline-flex min-h-7.5 items-center justify-center rounded-xs px-2 font-label text-[11px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
            motionPaused ? "transition-none" : "transition-colors duration-120"
          } ${
            locale === "en"
              ? "bg-pixel-yellow text-midnight-navy"
              : "text-on-surface-variant hover:text-warm-cream"
          }`}
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => setLocale("id")}
          aria-pressed={locale === "id"}
          aria-label={t.header.switchToIdAria}
          className={`inline-flex min-h-7.5 items-center justify-center rounded-xs px-2 font-label text-[11px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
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

      <WorldMapHeaderButton onBeforeOpen={onCloseMenu} />

      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? t.header.closeMenuAria : t.header.openMenuAria}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={onToggleMenu}
        className="flex size-11 cursor-pointer items-center justify-center rounded-sm border-2 border-turquoise bg-dark-teal text-warm-cream rpg-shadow rpg-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise xl:hidden"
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
  );
});

const MobileNavItem = memo(function MobileNavItem({
  id,
  label,
  code,
  realmName,
  motionPaused,
  onSelect,
}: {
  id: SectionId;
  label: string;
  code?: string;
  realmName?: string;
  motionPaused: boolean;
  onSelect: () => void;
}) {
  const isActive = useIsRealmActive(id);
  const { lockRealm } = useRpgExplorationActions();

  return (
    <li>
      <a
        href={`#${id}`}
        aria-current={isActive ? "location" : undefined}
        onClick={() => {
          lockRealm(id);
          onSelect();
        }}
        className={`flex min-h-12 items-center justify-between gap-2 rounded-sm border px-4 font-sans text-body-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise ${
          motionPaused ? "transition-none" : "transition-colors duration-120"
        } ${
          isActive
            ? "border-turquoise bg-dark-teal text-pixel-yellow"
            : "border-transparent text-on-surface-variant hover:border-outline-variant/80 hover:bg-dark-teal hover:text-warm-cream"
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {code && (
            <span className="font-mono text-[10px] text-turquoise/85 tabular-nums">
              {code}
            </span>
          )}
          <span>{label}</span>
          {realmName && (
            <span className="text-[11px] font-normal text-on-surface-variant truncate">
              · {realmName}
            </span>
          )}
        </span>
        {isActive && (
          <span aria-hidden="true" className="size-2 bg-pixel-yellow shrink-0" />
        )}
      </a>
    </li>
  );
});

const MobileHudDrawer = memo(function MobileHudDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { locale, t } = useTranslations();
  const motionPaused = useGlobalMotionPaused();
  const worldLocations = getWorldLocations(locale);

  return (
    <div
      id="mobile-menu"
      aria-hidden={!open}
      className={`absolute inset-x-0 top-full z-40 grid border-b-2 bg-midnight-navy/98 shadow-[0_8px_24px_var(--header-shadow-color)] xl:hidden ${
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
            <ThemeSwitcher variant="mobile" onSelect={onClose} />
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
                  onClose();
                }}
                aria-pressed={locale === "en"}
                aria-label={t.header.switchToEnAria}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-xs px-2.5 font-label text-label-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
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
                  onClose();
                }}
                aria-pressed={locale === "id"}
                aria-label={t.header.switchToIdAria}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-xs px-2.5 font-label text-label-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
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
              const realmInfo = worldLocations.find((loc) => loc.id === item.id);
              return (
                <MobileNavItem
                  key={item.id}
                  id={item.id}
                  label={t.header.navLabels[item.id]}
                  code={realmInfo?.code}
                  realmName={realmInfo?.name}
                  motionPaused={motionPaused}
                  onSelect={onClose}
                />
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
});

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const scrolled = useWorldScrollProgress(progressRef);
  const motionPaused = useGlobalMotionPaused();

  const handleToggleMenu = useCallback(() => {
    setOpen((value) => !value);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setOpen(false);
  }, []);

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
    const query = window.matchMedia("(min-width: 1280px)");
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
          ? "border-turquoise/60 bg-deep-blue/98 shadow-[0_4px_16px_var(--header-shadow-color)]"
          : "border-turquoise/35 bg-midnight-navy/92"
      }`}
    >
      <div className="container-page flex h-16 w-full items-center justify-between gap-2 xl:gap-3 2xl:gap-4">
        <HeaderBrand />
        <DesktopPrimaryNav />
        <TabletActiveRealmButton />
        <DesktopUtilityControls
          open={open}
          buttonRef={buttonRef}
          onToggleMenu={handleToggleMenu}
          onCloseMenu={handleCloseMenu}
        />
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

      <MobileHudDrawer open={open} onClose={handleCloseMenu} />
    </header>
  );
}
