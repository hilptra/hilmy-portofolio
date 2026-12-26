"use client";

import Link from "next/link";
import { useEffect, useRef, type MouseEvent } from "react";
import {
  jumpToProProject,
  scrollToProTarget,
  setActiveProSection,
  useActiveProProjectIndex,
  useActiveProSection,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";
import {
  getProfessionalNavItems,
  type ProfessionalSectionId,
} from "@/data/professional/navigation";
import { getProfessionalProjects } from "@/data/professional/shared";
import { getProfessionalUi } from "@/data/professional/ui";
import { useLocale } from "@/lib/i18n/locale-store";

/**
 * Subtle right-gutter editorial chapter rail on desktop (`lg+`).
 * Synchronized with `ProNavbar`'s active section store and `ProProjects`'s
 * active project store, with a continuous GPU-scaled vertical scroll track.
 */
export function ProChapterRail() {
  const locale = useLocale();
  const ui = getProfessionalUi(locale);
  const navItems = getProfessionalNavItems(locale);
  const projects = getProfessionalProjects(locale);
  const active = useActiveProSection();
  const activeProjectIdx = useActiveProProjectIndex();
  const motionDisabled = useProMotionDisabled();
  const trackFillRef = useRef<HTMLSpanElement>(null);

  const safeProjectIdx = Math.min(
    activeProjectIdx,
    Math.max(0, projects.length - 1),
  );
  const activeProject = projects[safeProjectIdx];

  const activeIndex = Math.max(
    0,
    navItems.findIndex((item) => item.id === active),
  );

  useEffect(() => {
    const fill = trackFillRef.current;
    if (!fill) return;

    if (motionDisabled) {
      const discreteRatio =
        navItems.length > 0 ? (activeIndex + 1) / navItems.length : 0;
      fill.style.transform = `scaleY(${discreteRatio.toFixed(4)})`;
      return;
    }

    let rafId = 0;

    const syncTrack = () => {
      rafId = 0;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        scrollable > 0
          ? Math.min(1, Math.max(0, window.scrollY / scrollable))
          : 1;
      fill.style.transform = `scaleY(${progress.toFixed(4)})`;
    };

    const scheduleSync = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(syncTrack);
    };

    syncTrack();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(scheduleSync);
      resizeObserver.observe(document.documentElement);
    }

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
    };
  }, [activeIndex, motionDisabled, navItems.length]);

  const transitionClass = motionDisabled
    ? "transition-none"
    : "transition-[color,width,background-color,opacity,transform] duration-200 ease-out";

  function handleSelect(
    event: MouseEvent<HTMLAnchorElement>,
    id: ProfessionalSectionId,
    href: `#${ProfessionalSectionId}`,
  ) {
    if (scrollToProTarget(href, motionDisabled)) {
      event.preventDefault();
    }
    setActiveProSection(id);
  }

  return (
    <nav
      aria-label={ui.navigation.chapterNavAria}
      className="pointer-events-none fixed top-1/2 right-2 xl:right-3 z-30 hidden -translate-y-1/2 lg:flex flex-col items-end"
    >
      <div className="pointer-events-auto relative pr-2.5">
        {/* Continuous Vertical Chapter Progress Track */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 bottom-2 right-0 w-[2px] bg-[var(--pro-hairline)] overflow-hidden"
        >
          <span
            ref={trackFillRef}
            style={{ transform: "scaleY(0)" }}
            className="block h-full w-full origin-top bg-gradient-to-b from-[var(--pro-signal)] to-[var(--pro-lime)] will-change-transform"
          />
        </div>

        <ol className="flex flex-col items-end gap-0.5 py-1.5">
          {navItems.map((item, idx) => {
            const isActive = active === item.id;
            const num = String(idx + 1).padStart(2, "0");
            const isProjectsChapter = item.id === "projects";
            const tooltipText =
              isProjectsChapter && isActive && activeProject
                ? `${item.label} · ${activeProject.index} ${activeProject.title}`
                : item.label;

            return (
              <li key={item.id} className="flex flex-col items-end">
                <Link
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  aria-label={`${num} ${tooltipText}`}
                  onClick={(event) => handleSelect(event, item.id, item.href)}
                  className={`group relative flex min-h-8 items-center justify-end gap-2 px-1 py-1 font-mono text-[10px] tracking-[0.12em] uppercase ${transitionClass}`}
                >
                  <span
                    className={`pointer-events-none absolute right-full mr-2 whitespace-nowrap border border-[var(--pro-hairline-strong)] bg-[var(--pro-near-black)] px-2 py-0.5 shadow-lg ${transitionClass} ${
                      isActive
                        ? "opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 2xl:opacity-100 2xl:translate-x-0 text-[var(--pro-lime)]"
                        : "opacity-0 translate-x-1 text-[var(--pro-ivory-muted)] group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
                    }`}
                  >
                    {tooltipText}
                  </span>

                  <span
                    className={`tabular-nums ${
                      isActive
                        ? "font-semibold text-[var(--pro-lime)]"
                        : "text-[var(--pro-ivory-subtle)] group-hover:text-[var(--pro-ivory)] group-focus-visible:text-[var(--pro-ivory)]"
                    }`}
                  >
                    {isProjectsChapter && isActive && activeProject
                      ? `${num}·${activeProject.index}`
                      : num}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`h-px ${transitionClass} ${
                      isActive
                        ? "w-4 bg-[var(--pro-lime)]"
                        : "w-2 bg-[var(--pro-hairline-strong)] group-hover:w-3 group-hover:bg-[var(--pro-signal)] group-focus-visible:w-3 group-focus-visible:bg-[var(--pro-signal)]"
                    }`}
                  />
                </Link>

                {/* Synced Active Project Sub-Index Pips (01..04) inside Projects section */}
                {isProjectsChapter && isActive && projects.length > 0 && (
                  <div
                    role="group"
                    aria-label={ui.projects.caseIndexAria}
                    className="flex flex-col items-end gap-0 pr-0.5 pb-1"
                  >
                    {projects.map((proj, projIdx) => {
                      const isProjActive = projIdx === safeProjectIdx;
                      return (
                        <button
                          key={proj.slug}
                          type="button"
                          aria-current={isProjActive ? "step" : undefined}
                          aria-label={`${proj.index} ${proj.title}`}
                          onClick={() =>
                            jumpToProProject(proj.slug, motionDisabled)
                          }
                          className={`group relative flex min-h-6 min-w-7 items-center justify-end gap-1.5 px-1 font-mono text-[9px] tabular-nums cursor-pointer ${transitionClass} ${
                            isProjActive
                              ? "font-bold text-[var(--pro-lime)]"
                              : "text-[var(--pro-ivory-subtle)] hover:text-[var(--pro-ivory)]"
                          }`}
                        >
                          <span>{proj.index}</span>
                          <span
                            aria-hidden="true"
                            className={`h-px ${transitionClass} ${
                              isProjActive
                                ? "w-2.5 bg-[var(--pro-lime)]"
                                : "w-1.5 bg-[var(--pro-hairline)] group-hover:bg-[var(--pro-signal)]"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
