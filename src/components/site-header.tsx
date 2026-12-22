"use client";

import { useEffect, useRef, useState } from "react";
import { useRpgExploration } from "@/components/rpg/rpg-exploration-provider";
import { navItems, type SectionId } from "@/data/navigation";
import { WORLD_LOCATIONS } from "@/data/rpg-exploration";

function isSectionId(value: string): value is SectionId {
  return navItems.some((item) => item.id === value);
}

/**
 * Tracks the active section via IntersectionObserver + passive bottom-of-page
 * check (for Contact on tall viewports), while updating the 4px HUD scroll bar
 * directly via ref without triggering React re-renders.
 */
function useWorldHud(progressRef: React.RefObject<HTMLDivElement | null>): SectionId | null {
  const [active, setActive] = useState<SectionId | null>("home");

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.slice(1);
      if (hash === "") {
        setActive("home");
        return;
      }
      if (isSectionId(hash)) {
        setActive(hash);
      }
    };

    const updateProgress = () => {
      const bar = progressRef.current;
      if (!bar) return;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const frame = window.requestAnimationFrame(() => {
      syncFromHash();
      updateProgress();
    });

    const visible = new Set<SectionId>();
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

        if (visible.size > 0) {
          const firstVisible = navItems.find((item) => visible.has(item.id));
          if (firstVisible) {
            setActive((prev) =>
              prev === firstVisible.id ? prev : firstVisible.id,
            );
          }
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: 0,
      },
    );

    for (const item of navItems) {
      const section = document.getElementById(item.id);
      if (section) observer.observe(section);
    }

    const onScroll = () => {
      updateProgress();
      const nearBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        setActive((prev) => (prev === "contact" ? prev : "contact"));
      }
    };

    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(updateProgress);
      resizeObserver.observe(document.documentElement);
    }

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateProgress);
    };
  }, [progressRef]);

  return active;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const active = useWorldHud(progressRef);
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
    const query = window.matchMedia("(min-width: 768px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b-2 border-turquoise/50 bg-deep-blue"
    >
      <div className="container-page flex h-16 items-center justify-between gap-gutter-md">
        <a
          href="#home"
          className="group inline-flex items-center gap-gutter-sm rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
        >
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-sm border-2 border-warm-cream bg-pixel-yellow font-display text-headline-md font-bold text-midnight-navy"
          >
            H
          </span>
          <span className="font-display text-headline-md font-semibold text-warm-cream transition-colors duration-120 group-hover:text-pixel-yellow">
            HILMY.DEV
          </span>
        </a>

        <nav
          aria-label="Primary world navigation"
          className="hidden items-center gap-gutter-xs md:flex"
        >
          {navItems.map((item) => {
            const isActive = active === item.id;
            const isContactCta = item.id === "contact";

            let stateClass =
              "text-on-surface-variant hover:bg-dark-teal hover:text-warm-cream";
            if (isContactCta) {
              stateClass = isActive
                ? "border border-warm-cream bg-pixel-yellow text-midnight-navy"
                : "border border-warm-cream bg-turquoise text-midnight-navy hover:bg-pixel-yellow";
            } else if (isActive) {
              stateClass =
                "border border-turquoise bg-dark-teal text-pixel-yellow";
            }

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`rounded-sm px-3 py-1.5 font-label text-label-md font-medium transition-colors duration-120 ${stateClass}`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openWorldMap();
            }}
            aria-label={`Open World Map (${discoveredCount} of ${totalLocations} realms discovered)`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-pixel-yellow/75 bg-midnight-navy px-2.5 sm:px-3 font-label text-label-sm font-semibold text-pixel-yellow hover:bg-pixel-yellow hover:text-midnight-navy transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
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
            <span className="hidden sm:inline">WORLD MAP</span>
            <span className="sm:hidden">MAP</span>
            <span className="rounded-xs bg-dark-teal px-1.5 py-0.5 text-[11px] font-semibold text-turquoise">
              {discoveredCount}/{totalLocations}
            </span>
          </button>

          <button
            ref={buttonRef}
            type="button"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="flex size-11 items-center justify-center rounded-sm border-2 border-turquoise bg-dark-teal text-warm-cream rpg-shadow rpg-btn-press md:hidden"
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
        className="h-1 w-full overflow-hidden bg-midnight-navy"
        aria-hidden="true"
      >
        <div
          ref={progressRef}
          style={{ transform: "scaleX(0)" }}
          className="h-full w-full origin-left bg-turquoise"
        />
      </div>

      {/* Mobile HUD drawer */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="border-t-2 border-outline-variant bg-midnight-navy px-page-margin py-gutter-md md:hidden"
      >
        <ul className="flex flex-col gap-gutter-xs">
          {navItems.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-12 items-center justify-between rounded-sm px-4 font-label text-label-md font-medium transition-colors duration-120 ${
                    isActive
                      ? "border border-turquoise bg-dark-teal text-pixel-yellow"
                      : "text-on-surface-variant hover:bg-dark-teal hover:text-warm-cream"
                  }`}
                >
                  <span>{item.label}</span>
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
      </div>
    </header>
  );
}
