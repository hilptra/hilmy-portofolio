"use client";

import { useEffect, useRef, type MouseEvent, type RefObject } from "react";
import type { ProjectEntry } from "@/data/projects";
import {
  renderRpgKeywords,
  type RpgKeywordEntry,
} from "@/components/rpg/typography/rpg-interactive-keyword";

const MODAL_RPG_KEYWORDS: readonly RpgKeywordEntry[] = [
  {
    phrase: "Next.js",
    imageSrc: "/images/web-preview/pakelagi.png",
    caption: "Pakelagi · Next.js",
    loreTag: "Framework · App Router",
  },
  {
    phrase: "Laravel",
    imageSrc: "/images/web-preview/city-library.png",
    caption: "City Library · Laravel",
    loreTag: "Backend · PHP MVC",
  },
];
import { useTranslations } from "@/lib/i18n/use-translations";
import {
  ProjectPreviewPlate,
  type ProjectCardTheme,
} from "./project-preview-plate";

interface ProjectDetailModalProps {
  project: ProjectEntry;
  theme: ProjectCardTheme;
  triggerRef: RefObject<HTMLButtonElement | null>;
  transitionClass: string;
  onClose: () => void;
}

/**
 * Dynamically loaded RPG case-study dialog for Selected Works.
 * Preserves top-layer `showModal()`, Escape/backdrop closing, scrollbar width
 * compensation, and trigger focus restoration without shipping dialog markup
 * in the `/` initial bundle.
 */
export function ProjectDetailModal({
  project,
  theme,
  triggerRef,
  transitionClass,
  onClose,
}: ProjectDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { t } = useTranslations();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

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
      if (dialog.open) {
        dialog.close();
      }
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [project.slug]);

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleDialogClose() {
    onClose();
    triggerRef.current?.focus();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      closeDialog();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleDialogClose}
      onClick={handleBackdropClick}
      aria-labelledby="project-dialog-title"
      className="m-auto w-[calc(100%-1.5rem)] max-w-2xl rounded bg-deep-blue border-2 border-pixel-yellow text-warm-cream rpg-shadow-lg p-0 backdrop:bg-midnight-navy/80"
    >
      <div className="flex max-h-[85dvh] flex-col gap-5 overflow-y-auto p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
          <div className="flex flex-col gap-1">
            <p className="font-label text-label-sm uppercase text-pixel-yellow">
              REGION {project.index} {"//"} {project.category}
            </p>
            <h3
              id="project-dialog-title"
              className="font-display text-display-md text-warm-cream"
            >
              {project.title}
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              {project.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={closeDialog}
            aria-label={t.projects.closeModalAria}
            className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-sm border-2 border-outline-variant bg-midnight-navy font-label text-label-md text-warm-cream hover:border-coral-red hover:text-coral-red cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
          >
            ✕
          </button>
        </div>

        <ProjectPreviewPlate
          project={project}
          theme={theme}
          variant="modal"
          featuredLabel={t.projects.featuredBadge}
          previewAlt={t.projects.previewAlt(project.title)}
        />

        <dl className="grid grid-cols-1 gap-4 border-b border-outline-variant pb-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <dt className="font-label text-label-sm uppercase text-turquoise">
              {t.projects.roleLabel}
            </dt>
            <dd className="font-body text-body-sm text-warm-cream">
              {project.role}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="font-label text-label-sm uppercase text-turquoise">
              {t.projects.statusLabel}
            </dt>
            <dd className="font-body text-body-sm text-warm-cream">
              {project.status}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2">
          <h4 className="font-label text-label-sm uppercase text-sunset-orange">
            {t.projects.objectiveLabel}
          </h4>
          <p className="font-body text-body-md text-on-surface-variant">
            {renderRpgKeywords(project.objective, MODAL_RPG_KEYWORDS)}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h4 className="font-label text-label-sm uppercase text-sunset-orange">
            {t.projects.featuresLabel}
          </h4>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {project.features.map((item, idx) => (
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
            {project.contribution}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h4 className="font-label text-label-sm uppercase text-sunset-orange">
            {t.projects.technologiesLabel}
          </h4>
          <ul className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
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
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-11 items-center gap-2 rounded-sm bg-pixel-yellow px-4 py-2 font-label text-label-md font-semibold text-midnight-navy border-2 border-warm-cream rpg-shadow rpg-btn-press hover:bg-sunset-orange ${transitionClass}`}
                >
                  {t.projects.visitLiveSite}
                  <span aria-hidden="true">↗</span>
                </a>
              )}
              {project.repositoryUrl && (
                <a
                  href={project.repositoryUrl}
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
              onClick={closeDialog}
              className={`inline-flex min-h-11 items-center rounded-sm border-2 border-outline-variant bg-midnight-navy px-4 py-2 font-label text-label-md text-warm-cream hover:border-pixel-yellow cursor-pointer ${transitionClass}`}
            >
              {t.common.close}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
