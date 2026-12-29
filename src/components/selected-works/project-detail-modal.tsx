"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type RefObject,
} from "react";
import type { ProjectEntry } from "@/data/projects";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";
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
  currentPosition: number;
  totalProjects: number;
  triggerRef: RefObject<HTMLButtonElement | null>;
  transitionClass: string;
  onPrev?: () => void;
  onNext?: () => void;
  onClose: () => void;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

/**
 * Dynamically loaded RPG case-study dialog for Selected Works.
 * Preserves top-layer `showModal()`, Escape/backdrop closing, scrollbar width
 * compensation, trigger focus restoration, and circular Prev/Next cycling
 * without closing/reopening the dialog.
 */
export function ProjectDetailModal({
  project,
  theme,
  currentPosition,
  totalProjects,
  triggerRef,
  transitionClass,
  onPrev,
  onNext,
  onClose,
}: ProjectDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [hasCycled, setHasCycled] = useState(false);
  const motionDisabled = useRpgMotionDisabled();
  const { t } = useTranslations();

  const triggerPrev = useCallback(() => {
    if (!onPrev) return;
    setHasCycled(true);
    onPrev();
  }, [onPrev]);

  const triggerNext = useCallback(() => {
    if (!onNext) return;
    setHasCycled(true);
    onNext();
  }, [onNext]);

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
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTop = 0;
    }
  }, [project.slug]);

  useEffect(() => {
    if (!onPrev && !onNext) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey ||
        isEditableElement(event.target)
      ) {
        return;
      }

      if (event.key === "ArrowLeft" && onPrev) {
        event.preventDefault();
        triggerPrev();
      } else if (event.key === "ArrowRight" && onNext) {
        event.preventDefault();
        triggerNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onNext, onPrev, triggerNext, triggerPrev]);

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
      <div
        ref={scrollContainerRef}
        className="flex max-h-[85dvh] flex-col gap-5 overflow-y-auto p-5 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
          <div className="flex flex-col gap-1">
            <p className="font-label text-label-sm uppercase text-pixel-yellow">
              REGION {project.index} {"//"} {project.category}
            </p>
            <h3
              id="project-dialog-title"
              className="font-headline text-display-md font-bold tracking-[-0.01em] leading-[1.25] text-warm-cream"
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

        {(onPrev || onNext) && (
          <nav
            aria-label={t.projects.paginationAria}
            className="flex items-center justify-between gap-2 rounded-xs border border-outline-variant bg-midnight-navy/85 px-2.5 py-1.5"
          >
            <button
              type="button"
              onClick={triggerPrev}
              aria-label={t.common.previous}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xs border border-turquoise/70 bg-dark-teal px-3 py-1.5 font-label text-label-sm font-semibold text-warm-cream rpg-btn-press hover:border-pixel-yellow hover:text-pixel-yellow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
            >
              <span aria-hidden="true">←</span>
              <span>{t.common.previous}</span>
            </button>

            <p
              aria-live="polite"
              className="font-label text-label-sm font-semibold text-pixel-yellow tabular-nums"
            >
              {String(currentPosition).padStart(2, "0")} /{" "}
              {String(totalProjects).padStart(2, "0")}
            </p>

            <button
              type="button"
              onClick={triggerNext}
              aria-label={t.common.next}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xs border border-turquoise/70 bg-dark-teal px-3 py-1.5 font-label text-label-sm font-semibold text-warm-cream rpg-btn-press hover:border-pixel-yellow hover:text-pixel-yellow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow ${transitionClass}`}
            >
              <span>{t.common.next}</span>
              <span aria-hidden="true">→</span>
            </button>
          </nav>
        )}

        <ProjectPreviewPlate
          key={project.slug}
          project={project}
          theme={theme}
          variant="modal"
          featuredLabel={t.projects.featuredBadge}
          previewAlt={t.projects.previewAlt(project.title)}
          animateWipe={hasCycled && !motionDisabled}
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
          <h4 className="font-display text-label-sm font-semibold tracking-[0.04em] uppercase text-sunset-orange">
            {t.projects.objectiveLabel}
          </h4>
          <p className="font-body text-body-md text-on-surface-variant">
            {renderRpgKeywords(project.objective, MODAL_RPG_KEYWORDS)}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h4 className="font-display text-label-sm font-semibold tracking-[0.04em] uppercase text-sunset-orange">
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
          <h4 className="font-display text-label-sm font-semibold tracking-[0.04em] uppercase text-sunset-orange">
            {t.projects.contributionLabel}
          </h4>
          <p className="font-body text-body-md text-on-surface-variant">
            {project.contribution}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h4 className="font-display text-label-sm font-semibold tracking-[0.04em] uppercase text-sunset-orange">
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
