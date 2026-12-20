"use client";

import { useEffect, useRef, useState } from "react";
import { navItems, type SectionId } from "@/data/navigation";

function isSectionId(value: string): value is SectionId {
  return navItems.some((item) => item.id === value);
}

/**
 * Tracks the currently visible section using an IntersectionObserver band
 * positioned below the fixed navigation, while also respecting direct hash
 * navigation and browser back/forward hash changes.
 */
function useActiveSection(): SectionId | null {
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

    const frame = window.requestAnimationFrame(syncFromHash);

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
        // Active detection band below the fixed pill header
        rootMargin: "-20% 0px -55% 0px",
        threshold: 0,
      },
    );

    for (const item of navItems) {
      const section = document.getElementById(item.id);
      if (section) observer.observe(section);
    }

    const onScroll = () => {
      const nearBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        setActive((prev) => (prev === "contact" ? prev : "contact"));
      }
    };

    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return active;
}

const linkBase =
  "rounded-pill text-sm font-medium transition-colors duration-200";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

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

  // Close the menu if the viewport grows into the desktop layout.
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
      className="pointer-events-none fixed inset-x-0 top-3 z-50 sm:top-4"
    >
      <div className="container-page flex flex-col items-stretch md:items-center">
        <nav
          aria-label="Primary"
          className="pointer-events-auto flex items-center justify-between gap-2 rounded-pill border border-border bg-ink/85 py-1.5 pr-1.5 pl-5 text-paper backdrop-blur-md md:gap-6 md:pr-2"
        >
          <a
            href="#home"
            className="flex items-center gap-2.5 rounded-pill font-display text-base font-semibold tracking-tight"
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-lime"
            />
            Hilmy Putra
          </a>

          <ul className="hidden items-center gap-0.5 md:flex">
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className={`${linkBase} block px-3.5 py-2 ${
                      isActive
                        ? "bg-elevated text-foreground"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <button
            ref={buttonRef}
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="relative flex size-11 items-center justify-center rounded-full bg-elevated text-foreground md:hidden"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            >
              {open ? (
                <path d="M5 5l10 10M15 5L5 15" />
              ) : (
                <path d="M3.5 6.5h13M3.5 13.5h13" />
              )}
            </svg>
          </button>
        </nav>

        <div
          id="mobile-menu"
          hidden={!open}
          className="pointer-events-auto mt-2 rounded-card-lg border border-border bg-ink/95 p-2 text-paper backdrop-blur-md md:hidden"
        >
          <ul className="flex flex-col">
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-12 items-center justify-between rounded-card-sm px-4 font-display text-lg transition-colors duration-200 ${
                      isActive
                        ? "bg-elevated text-foreground"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-lime"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </header>
  );
}
