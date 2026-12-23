"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { ProjectEntry } from "@/data/projects";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";

interface ProjectShowcaseProps {
  projects: readonly ProjectEntry[];
}

const PROJECTS_PER_PAGE = 3;

const cardThemes = [
  {
    border: "border-pixel-yellow/80 hover:border-pixel-yellow",
    plateBorder: "border-pixel-yellow/50",
    accentText: "text-pixel-yellow",
    dotBg: "bg-pixel-yellow",
  },
  {
    border: "border-sunset-orange/80 hover:border-sunset-orange",
    plateBorder: "border-sunset-orange/50",
    accentText: "text-sunset-orange",
    dotBg: "bg-sunset-orange",
  },
  {
    border: "border-candy-pink/80 hover:border-candy-pink",
    plateBorder: "border-candy-pink/50",
    accentText: "text-candy-pink",
    dotBg: "bg-candy-pink",
  },
  {
    border: "border-meadow-green/80 hover:border-meadow-green",
    plateBorder: "border-meadow-green/50",
    accentText: "text-meadow-green",
    dotBg: "bg-meadow-green",
  },
] as const;

interface ProjectPreviewPlateProps {
  project: ProjectEntry;
  theme: (typeof cardThemes)[number];
  variant: "card" | "modal";
  featuredLabel: string;
  previewAlt: string;
}

/**
 * Pixel RPG specification plate used as the visual preview surface when no
 * raster screenshot asset is available for a project.
 */
function ProjectPreviewPlate({
  project,
  theme,
  variant,
  featuredLabel,
  previewAlt,
}: ProjectPreviewPlateProps) {
  const isModal = variant === "modal";

  if (project.previewImage) {
    return (
      <div
        className={`relative w-full bg-midnight-navy border-b-2 ${theme.plateBorder} overflow-hidden aspect-[2/1] ${
          isModal ? "rounded-sm border-2 max-h-85" : ""
        }`}
      >
        <Image
          src={project.previewImage}
          alt={previewAlt}
          fill
          sizes={
            isModal
              ? "(max-width: 768px) 95vw, 640px"
              : "(max-width: 767px) 95vw, (max-width: 1023px) 46vw, 30vw"
          }
          className="object-contain object-center"
        />

        {/* Subtle RPG region badge overlay */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-xs border border-outline-variant bg-midnight-navy/90 px-2 py-0.5 font-label text-[11px] ${theme.accentText}`}
          >
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-xs ${theme.dotBg}`}
            />
            REGION {project.index}
          </span>
          {project.featured && (
            <span className="rounded-xs bg-pixel-yellow px-1.5 py-0.5 font-label text-[11px] font-semibold leading-none text-midnight-navy">
              {featuredLabel}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full bg-midnight-navy pixel-grid-bg border-b-2 ${theme.plateBorder} flex flex-col justify-between overflow-hidden ${
        isModal
          ? "rounded-sm border-2 p-4 sm:p-5 min-h-37.5 sm:min-h-45"
          : "aspect-[16/10] p-3.5"
      }`}
    >
      {/* Retro cartridge / window top bar */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/70">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`size-2 rounded-xs ${theme.dotBg}`}
          />
          <span className={`font-label text-label-sm ${theme.accentText}`}>
            REGION {project.index}
          </span>
        </div>

        {project.featured ? (
          <span className="px-1.5 py-0.5 rounded-xs bg-pixel-yellow text-midnight-navy font-label text-[11px] font-semibold leading-none">
            {featuredLabel}
          </span>
        ) : (
          <span className="font-label text-[11px] text-turquoise truncate max-w-[55%] text-right">
            {project.status}
          </span>
        )}
      </div>

      {/* Center visual title / focus */}
      <div className="my-auto py-2 flex flex-col gap-1">
        <p
          className={`font-display text-warm-cream ${
            isModal ? "text-headline-lg sm:text-display-md" : "text-headline-md"
          } line-clamp-2`}
        >
          {project.subtitle}
        </p>
        {isModal && (
          <p className="font-body text-body-sm text-on-surface-variant">
            {project.projectFocus}
          </p>
        )}
      </div>

      {/* Bottom pixel scanline bar */}
      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-2 pt-1.5 border-t border-outline-variant/50"
      >
        <span className="font-label text-[11px] text-on-surface-variant/85 truncate">
          {project.technologies.slice(0, 2).join(" · ")}
        </span>
        <span className={`font-label text-[11px] ${theme.accentText}`}>
          {project.liveUrl ? "LIVE" : "REPO"}
        </span>
      </div>
    </div>
  );
}

export function ProjectShowcase({ projects }: ProjectShowcaseProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const dialogRef = useRef<HTMLDialogElement>(null);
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
    cardThemes[(activeIndex >= 0 ? activeIndex : 0) % cardThemes.length];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!activeSlug) {
      if (dialog.open) dialog.close();
      return;
    }

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [activeSlug]);

  function openProject(slug: string, event: MouseEvent<HTMLButtonElement>) {
    triggerRef.current = event.currentTarget;
    setActiveSlug(slug);
  }

  function closeProject() {
    dialogRef.current?.close();
  }

  function handleDialogClose() {
    setActiveSlug(null);
    triggerRef.current?.focus();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      closeProject();
    }
  }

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
          const theme = cardThemes[globalIndex % cardThemes.length];
          const primaryTechs = project.technologies.slice(0, 3);
          const extraCount = project.technologies.length - primaryTechs.length;

          return (
            <div
              key={project.slug}
              data-scrub-item
              className="island-base-sm flex flex-col"
            >
              <article
                className={`group flex-1 w-full rounded bg-dark-teal border-2 ${theme.border} rpg-shadow flex flex-col justify-between overflow-hidden ${transitionClass}`}
              >
                <button
                  type="button"
                  onClick={(event) => openProject(project.slug, event)}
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
                  />

                  <div className="p-4 flex flex-col gap-2">
                    <span
                      className={`font-label text-label-sm uppercase ${theme.accentText}`}
                    >
                      {project.category}
                    </span>
                    <h3
                      className={`font-headline text-headline-lg font-semibold text-warm-cream group-hover:text-pixel-yellow ${transitionClass}`}
                    >
                      {project.title}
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
                    onClick={(event) => openProject(project.slug, event)}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-xs font-label text-label-sm text-on-surface-variant hover:text-warm-cream cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${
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
                      className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xs border border-turquoise/75 bg-deep-blue px-2.5 py-1 font-label text-[11px] font-semibold text-turquoise hover:bg-turquoise hover:text-midnight-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
                    >
                      <span>{t.common.visitWebsite}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </article>
            </div>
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
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-turquoise/70 bg-dark-teal px-3.5 py-1.5 font-label text-label-md text-warm-cream hover:bg-turquoise hover:text-midnight-navy disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-dark-teal disabled:hover:text-warm-cream cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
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
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-turquoise/70 bg-dark-teal px-3.5 py-1.5 font-label text-label-md text-warm-cream hover:bg-turquoise hover:text-midnight-navy disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-dark-teal disabled:hover:text-warm-cream cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
          >
            <span>{t.common.next}</span>
            <span aria-hidden="true">→</span>
          </button>
        </nav>
      )}

      {/* Case Study Inspection Dialog */}
      <dialog
        ref={dialogRef}
        onClose={handleDialogClose}
        onClick={handleBackdropClick}
        aria-labelledby="project-dialog-title"
        className="m-auto w-[calc(100%-1.5rem)] max-w-2xl rounded bg-deep-blue border-2 border-pixel-yellow text-warm-cream rpg-shadow-lg p-0 backdrop:bg-midnight-navy/80"
      >
        {activeProject && (
          <div className="flex max-h-[85dvh] flex-col gap-5 overflow-y-auto p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
              <div className="flex flex-col gap-1">
                <p className="font-label text-label-sm uppercase text-pixel-yellow">
                  REGION {activeProject.index} {"//"} {activeProject.category}
                </p>
                <h3
                  id="project-dialog-title"
                  className="font-display text-display-md text-warm-cream"
                >
                  {activeProject.title}
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {activeProject.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={closeProject}
                aria-label={t.projects.closeModalAria}
                className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-sm border-2 border-outline-variant bg-midnight-navy font-label text-label-md text-warm-cream hover:border-coral-red hover:text-coral-red cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
              >
                ✕
              </button>
            </div>

            <ProjectPreviewPlate
              project={activeProject}
              theme={activeTheme}
              variant="modal"
              featuredLabel={t.projects.featuredBadge}
              previewAlt={t.projects.previewAlt(activeProject.title)}
            />

            <dl className="grid grid-cols-1 gap-4 border-b border-outline-variant pb-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <dt className="font-label text-label-sm uppercase text-turquoise">
                  {t.projects.roleLabel}
                </dt>
                <dd className="font-body text-body-sm text-warm-cream">
                  {activeProject.role}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="font-label text-label-sm uppercase text-turquoise">
                  {t.projects.statusLabel}
                </dt>
                <dd className="font-body text-body-sm text-warm-cream">
                  {activeProject.status}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-2">
              <h4 className="font-label text-label-sm uppercase text-sunset-orange">
                {t.projects.objectiveLabel}
              </h4>
              <p className="font-body text-body-md text-on-surface-variant">
                {activeProject.objective}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="font-label text-label-sm uppercase text-sunset-orange">
                {t.projects.featuresLabel}
              </h4>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeProject.features.map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 rounded-xs border border-outline-variant bg-midnight-navy/70 px-3 py-2 font-body text-body-sm text-warm-cream"
                  >
                    <span className="font-label text-label-sm text-pixel-yellow">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-2">
              <h4 className="font-label text-label-sm uppercase text-sunset-orange">
                {t.projects.contributionLabel}
              </h4>
              <p className="font-body text-body-md text-on-surface-variant">
                {activeProject.contribution}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="font-label text-label-sm uppercase text-sunset-orange">
                {t.projects.technologiesLabel}
              </h4>
              <ul className="flex flex-wrap gap-2">
                {activeProject.technologies.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-xs border border-sky-blue/50 bg-midnight-navy px-2.5 py-1 font-label text-label-sm text-sky-blue"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-2 border-t border-outline-variant pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-11 items-center gap-2 rounded-sm bg-pixel-yellow px-4 py-2 font-label text-label-md font-semibold text-midnight-navy border-2 border-warm-cream rpg-shadow rpg-btn-press hover:bg-sunset-orange ${transitionClass}`}
                    >
                      {t.projects.visitLiveSite}
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  {activeProject.repositoryUrl && (
                    <a
                      href={activeProject.repositoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-11 items-center gap-2 rounded-sm border-2 border-turquoise bg-dark-teal px-4 py-2 font-label text-label-md text-warm-cream hover:bg-turquoise hover:text-midnight-navy ${transitionClass}`}
                    >
                      {t.projects.viewRepository}
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={closeProject}
                  className={`inline-flex min-h-11 items-center rounded-sm border-2 border-outline-variant bg-midnight-navy px-4 py-2 font-label text-label-md text-warm-cream hover:border-pixel-yellow cursor-pointer ${transitionClass}`}
                >
                  {t.common.close}
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
