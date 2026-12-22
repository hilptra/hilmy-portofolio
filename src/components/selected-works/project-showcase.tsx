"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { ProjectEntry } from "@/data/projects";

interface ProjectShowcaseProps {
  projects: readonly ProjectEntry[];
}

const secondaryCardThemes = [
  {
    border: "border-sunset-orange",
    plateBorder: "border-sunset-orange/60",
    labelText: "text-sunset-orange",
    btnHover:
      "border-sunset-orange hover:bg-sunset-orange hover:text-midnight-navy",
  },
  {
    border: "border-candy-pink",
    plateBorder: "border-candy-pink/60",
    labelText: "text-candy-pink",
    btnHover:
      "border-candy-pink hover:bg-candy-pink hover:text-midnight-navy",
  },
  {
    border: "border-meadow-green",
    plateBorder: "border-meadow-green/60",
    labelText: "text-meadow-green",
    btnHover:
      "border-meadow-green hover:bg-meadow-green hover:text-midnight-navy",
  },
] as const;

export function ProjectShowcase({ projects }: ProjectShowcaseProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const featured = projects.find((project) => project.featured) ?? projects[0];
  const secondaryProjects = projects.filter(
    (project) => project.slug !== featured?.slug,
  );
  const activeProject =
    projects.find((project) => project.slug === activeSlug) ?? null;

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

  function openProject(
    slug: string,
    event: MouseEvent<HTMLButtonElement>,
  ) {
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

  return (
    <>
      {/* Featured Region: Lead 12-col Floating Citadel Island */}
      {featured && (
        <div data-reveal className="island-base mb-gutter-xl">
          <article className="group rounded bg-dark-teal border-2 border-pixel-yellow rpg-shadow-lg overflow-hidden grid grid-cols-12 items-stretch">
            {/* Specification Plate (replaces unverified external AIDA raster URL) */}
            <div className="relative col-span-12 lg:col-span-7 bg-midnight-navy pixel-grid-bg border-b-2 lg:border-b-0 lg:border-r-2 border-pixel-yellow/60 p-6 sm:p-gutter-xl flex flex-col justify-between gap-gutter-md min-h-[260px]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-gutter-sm border-b border-outline-variant">
                <span className="font-label text-label-sm text-pixel-yellow">
                  REGION {featured.index} {"//"} {featured.category.toUpperCase()}
                </span>
                <span className="font-label text-label-sm text-turquoise">
                  {featured.status}
                </span>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <p className="font-headline text-headline-lg font-semibold text-warm-cream">
                  {featured.subtitle}
                </p>
                <p className="font-body text-body-md text-on-surface-variant">
                  {featured.projectFocus}
                </p>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-gutter-sm border-t border-outline-variant">
                {featured.features.slice(0, 4).map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 font-body text-body-sm text-on-surface-variant"
                  >
                    <span className="font-label text-label-sm text-pixel-yellow shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-12 lg:col-span-5 p-6 sm:p-gutter-xl flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="px-2.5 py-0.5 rounded-xs bg-pixel-yellow text-midnight-navy font-label text-label-sm">
                    FEATURED REGION
                  </span>
                  <span className="font-label text-label-sm text-turquoise">
                    {featured.role}
                  </span>
                </div>

                <h3 className="font-display text-display-md text-warm-cream">
                  {featured.title}
                </h3>

                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {featured.objective}
                </p>

                <div className="flex flex-wrap gap-gutter-sm">
                  {featured.technologies.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-xs bg-deep-blue border border-sky-blue/60 font-label text-label-sm text-sky-blue"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <footer className="pt-gutter-md border-t border-outline-variant flex flex-wrap items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={(event) => openProject(featured.slug, event)}
                  className="inline-flex min-h-11 items-center gap-gutter-xs px-gutter-md py-2.5 rounded-sm bg-pixel-yellow text-midnight-navy border-2 border-warm-cream rpg-shadow rpg-btn-press hover:bg-sunset-orange transition-colors duration-120 cursor-pointer"
                >
                  <span className="font-label text-label-md font-semibold">
                    Inspect Region
                  </span>
                </button>
                {featured.liveUrl && (
                  <a
                    href={featured.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 px-3 py-2 rounded-sm bg-deep-blue text-turquoise border border-turquoise hover:bg-turquoise hover:text-midnight-navy font-label text-label-md transition-colors duration-120"
                  >
                    Live Site
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </footer>
            </div>
          </article>
        </div>
      )}

      {/* Secondary Regions (3-Column Floating Islands Grid) */}
      <div
        data-reveal-group
        className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
      >
        {secondaryProjects.map((project, idx) => {
          const theme = secondaryCardThemes[idx % secondaryCardThemes.length];
          return (
            <div key={project.slug} className="island-base-sm flex flex-col">
              <article
                className={`group flex-1 rounded bg-dark-teal border-2 ${theme.border} rpg-shadow flex flex-col justify-between overflow-hidden transition-colors duration-120`}
              >
                <div>
                  <div
                    className={`bg-midnight-navy pixel-grid-bg border-b-2 ${theme.plateBorder} p-gutter-md flex flex-col justify-between gap-2 min-h-[120px]`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-label text-label-sm ${theme.labelText}`}
                      >
                        REGION {project.index}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-variant">
                        {project.status}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-warm-cream">
                      {project.subtitle}
                    </p>
                  </div>

                  <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                    <span
                      className={`font-label text-label-sm ${theme.labelText}`}
                    >
                      {project.category.toUpperCase()}
                    </span>
                    <h3 className="font-headline text-headline-lg font-semibold text-warm-cream">
                      {project.title}
                    </h3>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {project.objective}
                    </p>
                  </div>
                </div>

                <footer className="px-gutter-lg pb-gutter-lg pt-gutter-sm border-t border-outline-variant flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={(event) => openProject(project.slug, event)}
                    className={`inline-flex min-h-11 items-center gap-1.5 px-3 py-1.5 rounded-sm bg-deep-blue text-warm-cream border ${theme.btnHover} font-label text-label-md transition-colors duration-120 cursor-pointer`}
                  >
                    Inspect Region
                  </button>

                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 font-label text-label-sm text-on-surface-variant hover:text-pixel-yellow transition-colors duration-120"
                    >
                      Live Site
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : project.repositoryUrl ? (
                    <a
                      href={project.repositoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 font-label text-label-sm text-on-surface-variant hover:text-pixel-yellow transition-colors duration-120"
                    >
                      Source
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                </footer>
              </article>
            </div>
          );
        })}
      </div>

      {/* Case Study Inspection Dialog */}
      <dialog
        ref={dialogRef}
        onClose={handleDialogClose}
        onClick={handleBackdropClick}
        aria-labelledby="project-dialog-title"
        className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded bg-deep-blue border-2 border-pixel-yellow text-warm-cream rpg-shadow-lg p-0 backdrop:bg-midnight-navy/80"
      >
        {activeProject && (
          <div className="flex max-h-[85dvh] flex-col gap-6 overflow-y-auto p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-5">
              <div className="flex flex-col gap-1.5">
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
                aria-label="Close project details"
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-sm border-2 border-outline-variant bg-midnight-navy font-label text-label-md text-warm-cream hover:border-coral-red hover:text-coral-red transition-colors duration-120 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <dl className="grid grid-cols-1 gap-4 border-b border-outline-variant pb-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <dt className="font-label text-label-sm uppercase text-turquoise">
                  Role
                </dt>
                <dd className="font-body text-body-sm text-warm-cream">
                  {activeProject.role}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="font-label text-label-sm uppercase text-turquoise">
                  Status
                </dt>
                <dd className="font-body text-body-sm text-warm-cream">
                  {activeProject.status}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-2">
              <h4 className="font-label text-label-sm uppercase text-sunset-orange">
                Objective
              </h4>
              <p className="font-body text-body-md text-on-surface-variant">
                {activeProject.objective}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="font-label text-label-sm uppercase text-sunset-orange">
                Verified Scope &amp; Features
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
                Contribution
              </h4>
              <p className="font-body text-body-md text-on-surface-variant">
                {activeProject.contribution}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="font-label text-label-sm uppercase text-sunset-orange">
                Technologies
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

            <div className="flex flex-col gap-2 border-t border-outline-variant pt-5">
              <p className="font-label text-label-sm text-on-surface-variant">
                Focus: {activeProject.projectFocus}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-3">
                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-pixel-yellow px-4 py-2 font-label text-label-md font-semibold text-midnight-navy border-2 border-warm-cream rpg-shadow rpg-btn-press hover:bg-sunset-orange transition-colors duration-120"
                    >
                      Visit Live Site
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  {activeProject.repositoryUrl && (
                    <a
                      href={activeProject.repositoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-sm border-2 border-turquoise bg-dark-teal px-4 py-2 font-label text-label-md text-warm-cream hover:bg-turquoise hover:text-midnight-navy transition-colors duration-120"
                    >
                      View Repository
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={closeProject}
                  className="inline-flex min-h-11 items-center rounded-sm border-2 border-outline-variant bg-midnight-navy px-4 py-2 font-label text-label-md text-warm-cream hover:border-pixel-yellow transition-colors duration-120 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
