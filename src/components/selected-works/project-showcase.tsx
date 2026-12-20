"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { ProjectEntry } from "@/data/projects";

interface ProjectShowcaseProps {
  projects: readonly ProjectEntry[];
}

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

    if (activeSlug && !dialog.open) {
      dialog.showModal();
    } else if (!activeSlug && dialog.open) {
      dialog.close();
    }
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
      {/* Lead featured project editorial spread */}
      {featured && (
        <article
          data-reveal
          className="grid grid-cols-1 gap-10 border-t border-border pt-10 sm:pt-12 lg:grid-cols-12 lg:gap-12 lg:pt-14"
        >
          <div className="flex flex-col justify-between gap-8 lg:col-span-7">
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-caption uppercase text-muted">
                <span>
                  {featured.index} / {featured.category}
                </span>
                <span aria-hidden="true" className="text-border">
                  ·
                </span>
                <span>{featured.role}</span>
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="font-display text-[clamp(2rem,1.4rem+2.5vw,3.5rem)] leading-[1.02] tracking-tight text-foreground">
                  {featured.title}
                </h3>
                <p className="font-display text-card font-normal text-muted">
                  {featured.subtitle}
                </p>
              </div>

              <p className="max-w-[48ch] text-foreground/90 sm:text-lg sm:leading-relaxed">
                {featured.objective}
              </p>
            </div>

            <div className="flex flex-col gap-6 border-t border-border pt-6">
              <ul className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                {featured.features.slice(0, 4).map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 py-1 text-sm text-foreground/90"
                  >
                    <span className="font-mono text-caption text-muted">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={(event) => openProject(featured.slug, event)}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-foreground px-6 text-sm font-medium text-background transition-colors duration-200 hover:bg-accent hover:text-paper"
                >
                  Inspect Case Study
                  <span aria-hidden="true">→</span>
                </button>
                <span className="font-mono text-caption text-muted">
                  {featured.status}
                </span>
              </div>
            </div>
          </div>

          {/* Typographic specification plate (fallback while screenshots are unavailable) */}
          <div className="flex flex-col justify-between gap-8 border border-border bg-elevated p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
              <span className="font-mono text-caption uppercase text-muted">
                Stack &amp; Environment
              </span>
              <span className="flex items-center gap-2 font-mono text-caption uppercase text-muted">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-accent"
                />
                Case {featured.index}
              </span>
            </div>

            <ul className="flex flex-wrap gap-2">
              {featured.technologies.map((tech) => (
                <li
                  key={tech}
                  className="border border-border bg-background px-3 py-1.5 font-mono text-caption text-foreground"
                >
                  {tech}
                </li>
              ))}
            </ul>

            <p className="border-t border-border pt-4 font-mono text-caption text-muted">
              {featured.projectFocus}
            </p>
          </div>
        </article>
      )}

      {/* Secondary projects editorial row */}
      <div
        data-reveal-group
        className="grid grid-cols-1 gap-8 border-y border-border py-10 md:grid-cols-3 md:gap-8 lg:py-12"
      >
        {secondaryProjects.map((project) => (
          <article
            key={project.slug}
            data-reveal-item
            className="flex flex-col justify-between gap-6 border-t border-border pt-6 md:border-t-0 md:pt-0"
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-caption uppercase text-muted">
                <span>
                  {project.index} / {project.category}
                </span>
                <span>{project.status}</span>
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="font-display text-card text-foreground">
                  {project.title}
                </h3>
                <p className="text-sm font-medium text-muted">
                  {project.subtitle}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-foreground/90">
                {project.objective}
              </p>

              <ul className="flex flex-wrap gap-1.5 pt-1">
                {project.technologies.map((tech) => (
                  <li
                    key={tech}
                    className="border border-border px-2.5 py-1 font-mono text-caption text-muted"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <button
                type="button"
                onClick={(event) => openProject(project.slug, event)}
                className="inline-flex min-h-11 items-center gap-2 font-mono text-caption uppercase text-foreground underline decoration-border underline-offset-4 transition-colors duration-200 hover:decoration-foreground"
              >
                Case Details
                <span aria-hidden="true">→</span>
              </button>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Live Site — ${project.title} (opens in a new tab)`}
                  className="inline-flex min-h-11 items-center gap-1.5 font-mono text-caption uppercase text-muted transition-colors duration-200 hover:text-foreground"
                >
                  Live
                  <span aria-hidden="true">↗</span>
                </a>
              )}

              {project.repositoryUrl && (
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`GitHub Repository — ${project.title} (opens in a new tab)`}
                  className="inline-flex min-h-11 items-center gap-1.5 font-mono text-caption uppercase text-muted transition-colors duration-200 hover:text-foreground"
                >
                  Repo
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Native top-layer modal dialog for full case-study details */}
      <dialog
        ref={dialogRef}
        aria-labelledby="project-dialog-title"
        onClose={handleDialogClose}
        onClick={handleBackdropClick}
        className="surface-light m-auto w-[min(92vw,46rem)] max-h-[min(88dvh,50rem)] overflow-y-auto border border-border p-0 shadow-none backdrop:bg-ink/75 backdrop:backdrop-blur-xs"
      >
        {activeProject && (
          <div className="flex flex-col gap-6 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div className="flex flex-col gap-1">
                <p className="font-mono text-caption uppercase text-muted">
                  {activeProject.index} / {activeProject.category} ·{" "}
                  {activeProject.status}
                </p>
                <h3
                  id="project-dialog-title"
                  className="font-display text-card text-foreground"
                >
                  {activeProject.title}
                </h3>
                <p className="text-sm text-muted">{activeProject.subtitle}</p>
              </div>

              <button
                type="button"
                onClick={closeProject}
                aria-label="Close project details"
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-button border border-border font-mono text-sm text-foreground transition-colors duration-200 hover:bg-elevated"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-5">
              <div>
                <h4 className="font-mono text-caption uppercase text-muted">
                  Objective
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/90 sm:text-base">
                  {activeProject.objective}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 border-t border-border pt-5 sm:grid-cols-2">
                <div>
                  <h4 className="font-mono text-caption uppercase text-muted">
                    Role
                  </h4>
                  <p className="mt-1.5 text-sm text-foreground">
                    {activeProject.role}
                  </p>
                </div>

                <div>
                  <h4 className="font-mono text-caption uppercase text-muted">
                    Project Focus
                  </h4>
                  <p className="mt-1.5 text-sm text-foreground/90">
                    {activeProject.projectFocus}
                  </p>
                </div>
              </div>

              <div className="border-t border-border pt-5">
                <h4 className="font-mono text-caption uppercase text-muted">
                  Contribution
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">
                  {activeProject.contribution}
                </p>
              </div>

              <div className="border-t border-border pt-5">
                <h4 className="font-mono text-caption uppercase text-muted">
                  Verified Features
                </h4>
                <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeProject.features.map((feature, idx) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-foreground/90"
                    >
                      <span className="font-mono text-caption text-muted">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-border pt-5">
                <h4 className="font-mono text-caption uppercase text-muted">
                  Technologies
                </h4>
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {activeProject.technologies.map((tech) => (
                    <li
                      key={tech}
                      className="border border-border bg-elevated px-3 py-1 font-mono text-caption text-foreground"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {(activeProject.liveUrl || activeProject.repositoryUrl) && (
              <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit live site for ${activeProject.title} (opens in a new tab)`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-button bg-foreground px-5 text-sm font-medium text-background transition-colors duration-200 hover:bg-accent hover:text-paper"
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
                    aria-label={`View GitHub repository for ${activeProject.title} (opens in a new tab)`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-button border border-border px-5 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-elevated"
                  >
                    View Repository
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
