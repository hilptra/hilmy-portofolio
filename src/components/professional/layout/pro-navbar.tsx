"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  PRO_MOTION,
  prefersProMotionAllowed,
  scrollToProTarget,
  setActiveProSection,
  useActiveProSection,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";
import {
  getProfessionalNavItems,
  professionalNavItems,
  type ProfessionalSectionId,
} from "@/data/professional/navigation";
import { getProfessionalUi } from "@/data/professional/ui";
import { setLocale, useLocale } from "@/lib/i18n/locale-store";
import { gsap, useGSAP } from "@/lib/motion/gsap";

function isProSectionId(value: string): value is ProfessionalSectionId {
  return professionalNavItems.some((item) => item.id === value);
}

function isNearBottom(
  scrollY = window.scrollY,
  innerHeight = window.innerHeight,
  scrollHeight = document.documentElement.scrollHeight,
): boolean {
  return scrollY + innerHeight >= scrollHeight - 24;
}

function applyIndicatorPosition(
  indicatorEl: HTMLSpanElement,
  rect: { left: number; width: number } | undefined,
) {
  if (!rect) {
    indicatorEl.style.opacity = "0";
    return;
  }
  indicatorEl.style.opacity = "1";
  indicatorEl.style.width = `${rect.width}px`;
  indicatorEl.style.transform = `translate3d(${rect.left}px, 0, 0)`;
}

export function ProNavbar() {
  const locale = useLocale();
  const ui = getProfessionalUi(locale);
  const navItems = getProfessionalNavItems(locale);
  const motionPaused = useProMotionDisabled();

  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveProSection();

  const headerRef = useRef<HTMLElement>(null);
  const barInnerRef = useRef<HTMLDivElement>(null);
  const navListRef = useRef<HTMLElement>(null);
  const activeIndicatorRef = useRef<HTMLSpanElement>(null);
  const navLinkRefs = useRef<
    Partial<Record<ProfessionalSectionId, HTMLAnchorElement | null>>
  >({});
  const indicatorRectsRef = useRef<
    Partial<Record<ProfessionalSectionId, { left: number; width: number }>>
  >({});
  const activeRef = useRef<ProfessionalSectionId>(active);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const lastPctRef = useRef(-1);

  const transitionClass = motionPaused
    ? "transition-none"
    : "transition-[color,background-color,border-color,opacity,transform] duration-200 ease-out";

  // Smooth navbar entrance without hiding links when Motion Off or reduced-motion is enabled.
  useGSAP(
    () => {
      const bar = barInnerRef.current;
      if (!bar || !prefersProMotionAllowed(motionPaused)) {
        if (bar) gsap.set(bar, { clearProps: "transform,opacity" });
        return;
      }

      gsap.fromTo(
        bar,
        { y: -12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          ease: PRO_MOTION.ease.editorial,
          clearProps: "transform,opacity",
        },
      );
    },
    { scope: headerRef, dependencies: [motionPaused] },
  );

  // Stagger editorial drawer links when the mobile/tablet menu opens.
  useGSAP(
    () => {
      const drawer = drawerRef.current;
      if (!drawer || !open) return;

      const items = drawer.querySelectorAll<HTMLElement>("[data-drawer-item]");
      if (!prefersProMotionAllowed(motionPaused)) {
        gsap.set(items, { clearProps: "transform,opacity" });
        return;
      }

      gsap.fromTo(
        items,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: PRO_MOTION.duration.fast,
          stagger: 0.03,
          ease: PRO_MOTION.ease.editorial,
          clearProps: "transform,opacity",
        },
      );
    },
    { scope: drawerRef, dependencies: [open, motionPaused] },
  );

  // Scroll state & active section detection across all 8 sections.
  useEffect(() => {
    const visible = new Set<ProfessionalSectionId>();
    let cachedInnerHeight = window.innerHeight;
    let cachedScrollHeight = document.documentElement.scrollHeight;
    let metricsDirty = false;

    const getScrollMetrics = () => {
      if (metricsDirty) {
        cachedInnerHeight = window.innerHeight;
        cachedScrollHeight = document.documentElement.scrollHeight;
        metricsDirty = false;
      }
      return {
        innerHeight: cachedInnerHeight,
        scrollHeight: cachedScrollHeight,
      };
    };

    const pickActive = () => {
      const scrollY = window.scrollY;
      if (scrollY <= 36) {
        setActiveProSection("home");
        return;
      }
      const { innerHeight, scrollHeight } = getScrollMetrics();
      if (isNearBottom(scrollY, innerHeight, scrollHeight)) {
        setActiveProSection("contact");
        return;
      }

      const bandTop = innerHeight * 0.2;
      const bandBottom = innerHeight * 0.45;
      let bestId: ProfessionalSectionId | null = null;
      let bestOverlap = -1;

      for (const item of professionalNavItems) {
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

      if (bestId) {
        setActiveProSection(bestId);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (!isProSectionId(id)) continue;
          if (entry.isIntersecting) {
            visible.add(id);
          } else {
            visible.delete(id);
          }
        }
        pickActive();
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: 0 },
    );

    for (const item of professionalNavItems) {
      const section = document.getElementById(item.id);
      if (section) observer.observe(section);
    }

    let progressRaf = 0;

    const updateProgressBar = () => {
      progressRaf = 0;
      const scrollY = window.scrollY;
      const { innerHeight, scrollHeight } = getScrollMetrics();

      if (scrollY <= 36) {
        setActiveProSection("home");
      } else if (isNearBottom(scrollY, innerHeight, scrollHeight)) {
        setActiveProSection("contact");
      }

      const bar = progressRef.current;
      if (!bar) return;

      const scrollable = scrollHeight - innerHeight;
      const progress =
        scrollable > 0
          ? Math.min(1, Math.max(0, scrollY / scrollable))
          : 0;
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;

      const pct = Math.round(progress * 100);
      if (pct !== lastPctRef.current) {
        lastPctRef.current = pct;
        bar.setAttribute("aria-valuenow", String(pct));
      }
    };

    const scheduleProgress = () => {
      if (progressRaf !== 0) return;
      progressRaf = window.requestAnimationFrame(updateProgressBar);
    };

    const invalidateMetrics = () => {
      metricsDirty = true;
      scheduleProgress();
    };

    const syncScroll = () => {
      const nextScrolled = window.scrollY > 16;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
      scheduleProgress();
    };

    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", invalidateMetrics, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(invalidateMetrics);
      resizeObserver.observe(document.documentElement);
    }

    return () => {
      if (progressRaf !== 0) window.cancelAnimationFrame(progressRaf);
      resizeObserver?.disconnect();
      observer.disconnect();
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", invalidateMetrics);
    };
  }, []);

  // Measure and cache nav link geometry only when locale, fonts, or nav container size change.
  useEffect(() => {
    const navEl = navListRef.current;
    const indicatorEl = activeIndicatorRef.current;
    if (!navEl || !indicatorEl) return;

    let cancelled = false;

    const measureLinks = () => {
      const next: Partial<
        Record<ProfessionalSectionId, { left: number; width: number }>
      > = {};
      const insetX = 10;
      for (const item of professionalNavItems) {
        const linkEl = navLinkRefs.current[item.id];
        if (!linkEl || linkEl.offsetWidth === 0) continue;
        next[item.id] = {
          left: Math.round(linkEl.offsetLeft + insetX),
          width: Math.max(12, Math.round(linkEl.offsetWidth - insetX * 2)),
        };
      }
      indicatorRectsRef.current = next;
      applyIndicatorPosition(indicatorEl, next[activeRef.current]);
    };

    measureLinks();

    if (
      typeof document !== "undefined" &&
      document.fonts &&
      document.fonts.status !== "loaded"
    ) {
      void document.fonts.ready.then(() => {
        if (!cancelled) measureLinks();
      });
    }

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(measureLinks);
      resizeObserver.observe(navEl);
    }

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
    };
  }, [locale]);

  // Reposition the sliding underline from cached link geometry when active section changes.
  useEffect(() => {
    activeRef.current = active;
    const indicatorEl = activeIndicatorRef.current;
    if (!indicatorEl) return;
    applyIndicatorPosition(indicatorEl, indicatorRectsRef.current[active]);
  }, [active]);

  // Close editorial menu on Escape, outside pointer click, or xl+ resize.
  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    function onPointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  function handleAnchorNavigate(
    event: MouseEvent<HTMLAnchorElement>,
    sectionId: ProfessionalSectionId,
    href: `#${ProfessionalSectionId}`,
    closeMenu = false,
  ) {
    if (scrollToProTarget(href, motionPaused)) {
      event.preventDefault();
    }
    setActiveProSection(sectionId);
    if (closeMenu) setOpen(false);
  }

  const activeNavIndex = Math.max(
    0,
    navItems.findIndex((item) => item.id === active),
  );
  const activeNavItem = navItems[activeNavIndex];
  const activeChapterNum = String(activeNavIndex + 1).padStart(2, "0");

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 border-b ${transitionClass} ${
        scrolled || open
          ? "border-[var(--pro-hairline)] bg-[#14171E]"
          : "border-transparent bg-[var(--pro-near-black)]"
      }`}
    >
      <div
        ref={barInnerRef}
        className="pro-container relative flex h-[var(--pro-nav-height)] items-center justify-between gap-4"
      >
        {/* Left — Editorial Brand Wordmark */}
        <Link
          href="#home"
          onClick={(event) => handleAnchorNavigate(event, "home", "#home", true)}
          className="group inline-flex min-h-11 shrink-0 items-center gap-3 py-1"
        >
          <span
            aria-hidden="true"
            className={`flex size-8 items-center justify-center bg-[var(--pro-lime)] font-mono text-xs font-bold tracking-tighter text-[var(--pro-near-black)] ${transitionClass} group-hover:bg-[var(--pro-signal)]`}
          >
            {ui.navigation.brandInitials}
          </span>
          <span className="font-sans text-sm sm:text-base font-bold uppercase tracking-[0.08em] text-[var(--pro-ivory)]">
            {ui.navigation.brandName}
          </span>
        </Link>

        {/* Center — Minimal Desktop Navigation (xl+) */}
        <nav
          ref={navListRef}
          aria-label={ui.navigation.primaryNavAria}
          className="hidden relative items-center gap-1 xl:flex"
        >
          {navItems.map((item) => {
            const isActive = active === item.id;
            return (
              <Link
                key={item.id}
                ref={(el) => {
                  navLinkRefs.current[item.id] = el;
                }}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                onClick={(event) =>
                  handleAnchorNavigate(event, item.id, item.href)
                }
                className={`relative px-2.5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] whitespace-nowrap ${transitionClass} ${
                  isActive
                    ? "text-[var(--pro-lime)]"
                    : "text-[var(--pro-ivory-muted)] hover:text-[var(--pro-ivory)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <span
            ref={activeIndicatorRef}
            aria-hidden="true"
            style={{ opacity: 0, width: "0px", transform: "translate3d(0px, 0, 0)" }}
            className={`pointer-events-none absolute bottom-0.5 left-0 h-[1.5px] bg-[var(--pro-lime)] ${
              motionPaused
                ? "transition-none"
                : "transition-[transform,width,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
            }`}
          />
        </nav>

        {/* Right — Compact Chapter Indicator (<lg), Language Toggle, RPG Switcher & Menu Trigger */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
          {/* Compact Non-Intrusive Mobile/Tablet Chapter Readout */}
          {activeNavItem && (
            <span
              aria-hidden="true"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--pro-ivory-subtle)] tabular-nums lg:hidden"
            >
              <span className="font-semibold text-[var(--pro-lime)]">
                {activeChapterNum}
              </span>
              <span>/</span>
              <span>0{navItems.length}</span>
              <span className="hidden sm:inline text-[var(--pro-ivory-muted)]">
                · {activeNavItem.label}
              </span>
            </span>
          )}

          {/* Desktop Inline Language Toggle (>= lg; mobile & tablet use 44x44 drawer controls) */}
          <div
            role="group"
            aria-label={ui.navigation.languageGroupAria}
            className="hidden lg:inline-flex items-center gap-1 font-mono text-[11px] font-semibold tracking-[0.1em]"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              aria-label={ui.navigation.switchToEnAria}
              className={`inline-flex min-h-11 min-w-11 xl:min-h-9 xl:min-w-0 items-center justify-center px-2 xl:px-1.5 cursor-pointer ${transitionClass} ${
                locale === "en"
                  ? "text-[var(--pro-lime)]"
                  : "text-[var(--pro-ivory-subtle)] hover:text-[var(--pro-ivory)]"
              }`}
            >
              EN
            </button>
            <span aria-hidden="true" className="text-[var(--pro-hairline-strong)]">
              /
            </span>
            <button
              type="button"
              onClick={() => setLocale("id")}
              aria-pressed={locale === "id"}
              aria-label={ui.navigation.switchToIdAria}
              className={`inline-flex min-h-11 min-w-11 xl:min-h-9 xl:min-w-0 items-center justify-center px-2 xl:px-1.5 cursor-pointer ${transitionClass} ${
                locale === "id"
                  ? "text-[var(--pro-lime)]"
                  : "text-[var(--pro-ivory-subtle)] hover:text-[var(--pro-ivory)]"
              }`}
            >
              ID
            </button>
          </div>

          {/* Mode Switcher -> Pixel RPG Mode (/) */}
          <Link
            href="/"
            prefetch={false}
            aria-label={ui.modeSwitcher.toRpgAria}
            className={`pro-arrow-link hidden sm:inline-flex min-h-11 xl:min-h-9 items-center gap-2 border border-[var(--pro-hairline-strong)] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--pro-ivory)] hover:border-[var(--pro-signal)] hover:bg-[var(--pro-signal)] hover:text-[var(--pro-near-black)] whitespace-nowrap ${transitionClass}`}
          >
            <span
              aria-hidden="true"
              className="size-1.5 bg-[var(--pro-signal)]"
            />
            <span>{ui.modeSwitcher.toRpgLabel}</span>
            <span aria-hidden="true" className="pro-arrow-ne">
              ↗
            </span>
          </Link>

          {/* Editorial Drawer Trigger (<1280px) */}
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={
              open ? ui.navigation.closeMenuAria : ui.navigation.openMenuAria
            }
            aria-expanded={open}
            aria-controls="pro-mobile-menu"
            onClick={() => setOpen((prev) => !prev)}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border border-[var(--pro-hairline-strong)] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pro-ivory)] hover:border-[var(--pro-lime)] hover:text-[var(--pro-lime)] cursor-pointer xl:hidden ${transitionClass}`}
          >
            <span>
              {open ? ui.navigation.closeMenuLabel : ui.navigation.menuLabel}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="size-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="square"
            >
              {open ? (
                <path d="M5 5l10 10M15 5L5 15" />
              ) : (
                <path d="M3 7h14M3 13h14" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Cinematic Thin Horizontal Scroll Progress Bar (fixed height, GPU scaleX) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[var(--pro-hairline)]/40">
        <div
          ref={progressRef}
          role="progressbar"
          aria-label={ui.navigation.scrollProgressAria}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          style={{ transform: "scaleX(0)" }}
          className="h-full w-full origin-left bg-gradient-to-r from-[var(--pro-signal)] to-[var(--pro-lime)] will-change-transform"
        />
      </div>

      {/* Bespoke Mobile & Tablet Editorial Index Overlay (does not lock body scroll) */}
      <div
        ref={drawerRef}
        id="pro-mobile-menu"
        aria-hidden={!open}
        inert={!open}
        className={`absolute inset-x-0 top-full z-40 grid border-b bg-[var(--pro-near-black)] xl:hidden ${
          motionPaused
            ? "transition-none"
            : "transition-[grid-template-rows,opacity,visibility] duration-200 ease-out"
        } ${
          open
            ? "visible grid-rows-[1fr] border-[var(--pro-hairline)] opacity-100"
            : "invisible pointer-events-none grid-rows-[0fr] border-transparent opacity-0"
        }`}
      >
        <div className="overflow-hidden max-h-[calc(100dvh-var(--pro-nav-height))] overflow-y-auto">
          <nav
            aria-label={ui.navigation.mobileNavAria}
            className="pro-container py-6 sm:py-8 flex flex-col gap-6"
          >
            <ol className="grid grid-cols-1 sm:grid-cols-2 border-t border-[var(--pro-hairline)]">
              {navItems.map((item, idx) => {
                const isActive = active === item.id;
                const indexNum = String(idx + 1).padStart(2, "0");
                return (
                  <li
                    key={item.id}
                    data-drawer-item
                    className="border-b border-[var(--pro-hairline)] sm:odd:pr-6 sm:even:pl-6"
                  >
                    <Link
                      href={item.href}
                      tabIndex={open ? 0 : -1}
                      aria-current={isActive ? "location" : undefined}
                      onClick={(event) =>
                        handleAnchorNavigate(event, item.id, item.href, true)
                      }
                      className={`pro-arrow-link group flex min-h-13 items-baseline justify-between gap-4 py-3 ${transitionClass}`}
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-mono text-xs text-[var(--pro-ivory-subtle)] tabular-nums">
                          {indexNum}
                        </span>
                        <span
                          className={`font-sans text-xl sm:text-2xl font-bold tracking-tight ${
                            isActive
                              ? "text-[var(--pro-lime)]"
                              : "text-[var(--pro-ivory)] group-hover:text-[var(--pro-signal)]"
                          }`}
                        >
                          {item.label}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`font-mono text-xs ${
                          isActive
                            ? "text-[var(--pro-lime)]"
                            : "pro-arrow-e text-[var(--pro-ivory-subtle)] group-hover:text-[var(--pro-signal)]"
                        }`}
                      >
                        {isActive ? "●" : "→"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>

            {/* Drawer Controls: Locale + Pixel RPG Mode Switcher */}
            <div
              data-drawer-item
              className="flex flex-wrap items-center justify-between gap-4 pt-1"
            >
              <div
                role="group"
                aria-label={ui.navigation.languageGroupAria}
                className="inline-flex items-center gap-1 border border-[var(--pro-hairline-strong)] px-1.5 py-0.5"
              >
                <button
                  type="button"
                  tabIndex={open ? 0 : -1}
                  onClick={() => {
                    setLocale("en");
                    setOpen(false);
                  }}
                  aria-pressed={locale === "en"}
                  aria-label={ui.navigation.switchToEnAria}
                  className={`min-h-11 min-w-11 px-2.5 font-mono text-xs font-semibold cursor-pointer ${
                    locale === "en"
                      ? "bg-[var(--pro-lime)] text-[var(--pro-near-black)]"
                      : "text-[var(--pro-ivory-muted)] hover:text-[var(--pro-ivory)]"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  tabIndex={open ? 0 : -1}
                  onClick={() => {
                    setLocale("id");
                    setOpen(false);
                  }}
                  aria-pressed={locale === "id"}
                  aria-label={ui.navigation.switchToIdAria}
                  className={`min-h-11 min-w-11 px-2.5 font-mono text-xs font-semibold cursor-pointer ${
                    locale === "id"
                      ? "bg-[var(--pro-lime)] text-[var(--pro-near-black)]"
                      : "text-[var(--pro-ivory-muted)] hover:text-[var(--pro-ivory)]"
                  }`}
                >
                  ID
                </button>
              </div>

              <Link
                href="/"
                prefetch={false}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                aria-label={ui.modeSwitcher.toRpgAria}
                className={`pro-arrow-link inline-flex min-h-11 items-center gap-2 border border-[var(--pro-signal)] bg-[var(--pro-signal-soft)] px-4 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pro-ivory)] hover:bg-[var(--pro-signal)] hover:text-[var(--pro-near-black)] ${transitionClass}`}
              >
                <span>{ui.modeSwitcher.toRpgLabel}</span>
                <span aria-hidden="true" className="pro-arrow-ne">
                  ↗
                </span>
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
