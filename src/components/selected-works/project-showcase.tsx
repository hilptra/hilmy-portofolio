"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState, type MouseEvent } from "react";
import type { ProjectEntry } from "@/data/projects";
import { useRpgTilt } from "@/components/rpg/motion/use-rpg-tilt";
import { RpgSplitReveal } from "@/components/rpg/typography/rpg-split-reveal";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import {
  PROJECT_CARD_THEMES,
  ProjectPreviewPlate,
  type ProjectCardTheme,
} from "./project-preview-plate";

const ProjectDetailModal = dynamic(
  () => import("./project-detail-modal").then((mod) => mod.ProjectDetailModal),
  { ssr: false },
);

const preloadProjectModal = () => {
  void import("./project-detail-modal");
};

interface ProjectShowcaseProps {
  projects: readonly ProjectEntry[];
}

const PROJECTS_PER_PAGE = 3;

interface ProjectShowcaseCardProps {
  project: ProjectEntry;
  theme: ProjectCardTheme;
  transitionClass: string;
  animateWipe: boolean;
  onOpen: (slug: string, event: MouseEvent<HTMLButtonElement>) => void;
}

function ProjectShowcaseCard({
  project,
  theme,
  transitionClass,
  animateWipe,
  onOpen,
}: ProjectShowcaseCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const { t } = useTranslations();

  useRpgTilt(cardRef, {
    resetKey: project.slug,
    maxTilt: 5,
    perspective: 800,
    hoverScale: 1.012,
    smoothing: 0.18,
  });

  const primaryTechs = project.technologies.slice(0, 3);
  const extraCount = project.technologies.length - primaryTechs.length;

  return (
    <div data-scrub-item className="island-base-sm flex flex-col">
      <article
        ref={cardRef}
        data-pixel-frame
        className={`group flex-1 w-full rounded bg-dark-teal border-2 ${theme.border} rpg-shadow rpg-tilt-card rpg-project-card flex flex-col ${transitionClass}`}
      >
        <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[inherit]">
          <span aria-hidden="true" className="rpg-tilt-highlight" />
        <button
          type="button"
          data-cursor="OPEN"
          onMouseEnter={preloadProjectModal}
          onFocus={preloadProjectModal}
          onClick={(event) => onOpen(project.slug, event)}
          aria-label={t.projects.inspectCardAria(
            project.title,
            project.category,
          )}
          className="w-full flex-1 flex flex-col justify-start text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pixel-yellow"
        >
          <ProjectPreviewPlate
            project={project}
            theme={theme}
            variant="card"
            featuredLabel={t.projects.featuredBadge}
            previewAlt={t.projects.previewAlt(project.title)}
            animateWipe={animateWipe}
          />

          <div className="p-4 flex flex-col gap-2">
            <span
              className={`font-label text-label-sm uppercase ${theme.accentText}`}
            >
              {project.category}
            </span>
            <h3
              className={`font-headline text-headline-lg font-semibold tracking-normal leading-[1.32] text-warm-cream group-hover:text-pixel-yellow ${transitionClass}`}
            >
              <RpgSplitReveal>{project.title}</RpgSplitReveal>
            </h3>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {primaryTechs.map((tech) => (
                <span
                  key={tech}
                  className="px-2 py-0.5 rounded-xs bg-deep-blue border border-sky-blue/50 font-label text-[11px] text-sky-blue"
                >
                  {tech}
                </span>
              ))}
              {extraCount > 0 && (
                <span className="px-2 py-0.5 rounded-xs bg-midnight-navy/70 border border-outline-variant font-label text-[11px] text-on-surface-variant">
                  +{extraCount}
                </span>
              )}
            </div>
          </div>
        </button>

        <div className="w-full px-4 py-2 border-t border-outline-variant flex items-center justify-between gap-2 bg-midnight-navy/35">
          <button
            type="button"
            onMouseEnter={preloadProjectModal}
            onFocus={preloadProjectModal}
            onClick={(event) => onOpen(project.slug, event)}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xs font-sans text-xs font-semibold text-on-surface-variant hover:text-warm-cream cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
              project.liveUrl ? "" : "w-full justify-between"
            } ${transitionClass}`}
          >
            <span>{t.common.inspectDetails}</span>
            <span
              aria-hidden="true"
              className={`font-label text-label-md ${theme.accentText}`}
            >
              →
            </span>
          </button>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.projects.visitWebsiteAria(project.title)}
              className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xs border border-turquoise/75 bg-deep-blue px-2.5 py-1 font-sans text-xs font-semibold text-turquoise hover:bg-turquoise hover:text-midnight-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
            >
              <span>{t.common.visitWebsite}</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
        </div>
      </article>
    </div>
  );
}

export function ProjectShowcase({ projects }: ProjectShowcaseProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasPaginated, setHasPaginated] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const motionPaused = useGlobalMotionPaused();
  const { t } = useTranslations();

  const totalPages = Math.max(1, Math.ceil(projects.length / PROJECTS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PROJECTS_PER_PAGE;
  const visibleProjects = projects.slice(
    startIndex,
    startIndex + PROJECTS_PER_PAGE,
  );

  const activeIndex = projects.findIndex(
    (project) => project.slug === activeSlug,
  );
  const activeProject = activeIndex >= 0 ? projects[activeIndex] : null;
  const activeTheme =
    PROJECT_CARD_THEMES[
      (activeIndex >= 0 ? activeIndex : 0) % PROJECT_CARD_THEMES.length
    ];

  function openProject(slug: string, event: MouseEvent<HTMLButtonElement>) {
    triggerRef.current = event.currentTarget;
    setActiveSlug(slug);
  }

  const handleCloseModal = useCallback(() => {
    setActiveSlug(null);
  }, []);

  const handlePrevProject = useCallback(() => {
    if (projects.length <= 1) return;
    setActiveSlug((prevSlug) => {
      const idx = projects.findIndex((p) => p.slug === prevSlug);
      const current = idx >= 0 ? idx : 0;
      const nextIdx = (current - 1 + projects.length) % projects.length;
      return projects[nextIdx]?.slug ?? prevSlug;
    });
  }, [projects]);

  const handleNextProject = useCallback(() => {
    if (projects.length <= 1) return;
    setActiveSlug((prevSlug) => {
      const idx = projects.findIndex((p) => p.slug === prevSlug);
      const current = idx >= 0 ? idx : 0;
      const nextIdx = (current + 1) % projects.length;
      return projects[nextIdx]?.slug ?? prevSlug;
    });
  }, [projects]);

  const transitionClass = motionPaused
    ? "transition-none"
    : "transition-colors duration-120";

  return (
    <>
      {/* Compact E-Commerce-Style Project Catalog Grid (1 col mobile, 2 col tablet, max 3 col desktop) */}
      <div
        data-scrub-group
        data-scrub-preset="archipelago"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch"
      >
        {visibleProjects.map((project, idx) => {
          const globalIndex = startIndex + idx;
          const theme =
            PROJECT_CARD_THEMES[globalIndex % PROJECT_CARD_THEMES.length];

          return (
            <ProjectShowcaseCard
              key={project.slug}
              project={project}
              theme={theme}
              transitionClass={transitionClass}
              animateWipe={hasPaginated}
              onOpen={openProject}
            />
          );
        })}
      </div>

      {/* Catalog Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label={t.projects.paginationAria}
          className="mt-gutter-lg flex items-center justify-between gap-3 rounded bg-midnight-navy/85 border-2 border-outline-variant px-3 py-2 rpg-shadow"
        >
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => {
              setHasPaginated(true);
              setPage((p) => Math.max(1, p - 1));
            }}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-turquoise/70 bg-dark-teal px-3.5 py-1.5 font-label text-label-md text-warm-cream rpg-btn-press hover:bg-turquoise hover:text-midnight-navy disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-dark-teal disabled:hover:text-warm-cream cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
          >
            <span aria-hidden="true">←</span>
            <span>{t.common.previous}</span>
          </button>

          <p
            aria-live="polite"
            className="font-label text-label-md text-pixel-yellow"
          >
            {t.projects.pageStatus(currentPage, totalPages)}
          </p>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => {
              setHasPaginated(true);
              setPage((p) => Math.min(totalPages, p + 1));
            }}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-turquoise/70 bg-dark-teal px-3.5 py-1.5 font-label text-label-md text-warm-cream rpg-btn-press hover:bg-turquoise hover:text-midnight-navy disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-dark-teal disabled:hover:text-warm-cream cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
          >
            <span>{t.common.next}</span>
            <span aria-hidden="true">→</span>
          </button>
        </nav>
      )}

      {activeProject && (
        <ProjectDetailModal
          project={activeProject}
          theme={activeTheme}
          currentPosition={activeIndex + 1}
          totalProjects={projects.length}
          triggerRef={triggerRef}
          transitionClass={transitionClass}
          onPrev={projects.length > 1 ? handlePrevProject : undefined}
          onNext={projects.length > 1 ? handleNextProject : undefined}
          onClose={handleCloseModal}
        />
      )}
    </>
  );
}
