"use client";

import { useEffect, useRef, type MouseEvent, type RefObject } from "react";
import type { ProjectEntry } from "@/data/projects";
import type { getProfessionalUi } from "@/data/professional/ui";
import { ProjectMediaFrame } from "./pro-project-media-frame";

interface ProProjectDetailModalProps {
  project: ProjectEntry;
  ui: ReturnType<typeof getProfessionalUi>;
  motionDisabled: boolean;
  transitionClass: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}

/**
 * Dynamically loaded Professional Mode project detail dialog.
 * Preserves Web Animations exit motion, Escape/backdrop handling,
 * document scrollbar compensation, and trigger focus restoration.
 */
export function ProProjectDetailModal({
  project,
  ui,
  motionDisabled,
  transitionClass,
  triggerRef,
  onClose,
}: ProProjectDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogPanelRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    closingRef.current = false;
    const rootEl = document.documentElement;
    const scrollbarWidth = window.innerWidth - rootEl.clientWidth;
    const prevPaddingRight = rootEl.style.paddingRight;

    if (scrollbarWidth > 0) {
      rootEl.style.paddingRight = `${scrollbarWidth}px`;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
      rootEl.style.paddingRight = prevPaddingRight;
    };
  }, [project.slug]);

  function closeProject() {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;

    const panel = dialogPanelRef.current;
    if (
      motionDisabled ||
      !panel ||
      typeof panel.animate !== "function" ||
      closingRef.current
    ) {
      closingRef.current = false;
      dialog.close();
      return;
    }

    closingRef.current = true;
    const anim = panel.animate(
      [
        { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
        { opacity: 0, transform: "translate3d(0, 10px, 0) scale(0.985)" },
      ],
      {
        duration: 150,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      },
    );

    const finalizeClose = () => {
      closingRef.current = false;
      if (dialog.open) {
        dialog.close();
      }
    };

    anim.onfinish = finalizeClose;
    anim.oncancel = finalizeClose;
  }

  function handleDialogClose() {
    closingRef.current = false;
    onClose();
    triggerRef.current?.focus();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      closeProject();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        if (!motionDisabled) {
          event.preventDefault();
          closeProject();
        }
      }}
      onClose={handleDialogClose}
      onClick={handleBackdropClick}
      aria-labelledby="pro-project-dialog-title"
      className="m-auto w-[calc(100%-1.5rem)] max-w-3xl border border-[var(--pro-hairline-strong)] bg-[var(--pro-surface-1)] text-[var(--pro-ivory)] p-0 shadow-2xl backdrop:bg-black/80"
    >
      <div
        ref={dialogPanelRef}
        className={`flex max-h-[85dvh] flex-col gap-6 overflow-y-auto p-6 sm:p-8 ${
          motionDisabled ? "" : "pro-dialog-enter"
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--pro-hairline)] pb-5">
          <div className="flex flex-col gap-1.5">
            <span className="pro-kicker text-[var(--pro-signal)]">
              {project.index} · {project.category}
            </span>
            <h3
              id="pro-project-dialog-title"
              className="font-sans text-2xl sm:text-3xl font-bold tracking-tight text-[var(--pro-ivory)]"
            >
              {project.title}
            </h3>
            <p className="font-sans text-sm font-medium text-[var(--pro-lime)]">
              {project.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={closeProject}
            aria-label={ui.projects.closeModal}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center border border-[var(--pro-hairline-strong)] bg-[var(--pro-near-black)] font-mono text-sm font-semibold text-[var(--pro-ivory)] hover:border-[var(--pro-lime)] hover:text-[var(--pro-lime)] cursor-pointer"
          >
            ✕
          </button>
        </div>

        {project.previewImage && (
          <ProjectMediaFrame
            project={project}
            featuredLabel={ui.projects.featuredBadge}
            motionPaused={motionDisabled}
            sizes="(max-width: 767px) 92vw, 720px"
          />
        )}

        <dl className="grid grid-cols-1 gap-4 border-b border-[var(--pro-hairline)] pb-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <dt className="pro-kicker">{ui.projects.roleLabel}</dt>
            <dd className="font-sans text-sm font-medium text-[var(--pro-ivory)]">
              {project.role}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="pro-kicker">{ui.projects.statusLabel}</dt>
            <dd className="font-sans text-sm font-medium text-[var(--pro-ivory)]">
              {project.status}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2">
          <h4 className="pro-kicker text-[var(--pro-lime)]">
            {ui.projects.objectiveLabel}
          </h4>
          <p className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)]">
            {project.objective}
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <h4 className="pro-kicker text-[var(--pro-lime)]">
            {ui.projects.featuresLabel}
          </h4>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {project.features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2.5 border-b border-[var(--pro-hairline)] py-2 font-sans text-xs sm:text-sm text-[var(--pro-ivory)]"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 size-1 shrink-0 bg-[var(--pro-lime)]"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <h4 className="pro-kicker text-[var(--pro-lime)]">
            {ui.projects.contributionLabel}
          </h4>
          <p className="font-sans text-sm leading-relaxed text-[var(--pro-ivory-muted)]">
            {project.contribution}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h4 className="pro-kicker text-[var(--pro-lime)]">
            {ui.projects.stackLabel}
          </h4>
          <ul className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <li
                key={tech}
                className="border border-[var(--pro-hairline-strong)] bg-[var(--pro-near-black)] px-2.5 py-1 font-mono text-xs text-[var(--pro-ivory)]"
              >
                {tech}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--pro-hairline)] pt-5">
          <div className="flex flex-wrap items-center gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center gap-2 bg-[var(--pro-signal)] px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pro-near-black)] hover:bg-[var(--pro-lime)] ${transitionClass}`}
              >
                <span>{ui.projects.visitLive}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}

            {project.repositoryUrl && (
              <a
                href={project.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center gap-2 border border-[var(--pro-hairline-strong)] px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pro-ivory)] hover:border-[var(--pro-signal)] hover:text-[var(--pro-signal)] ${transitionClass}`}
              >
                <span>{ui.projects.viewRepo}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={closeProject}
            className="inline-flex min-h-11 items-center border border-[var(--pro-hairline-strong)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pro-ivory-muted)] hover:border-[var(--pro-lime)] hover:text-[var(--pro-ivory)] cursor-pointer"
          >
            {ui.projects.closeModal}
          </button>
        </div>
      </div>
    </dialog>
  );
}
