"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  ProAtmosphereCanvas,
  type PointerNormTarget,
} from "@/components/professional/hero/pro-atmosphere-canvas";
import type { BlobInitialTrigger } from "@/components/professional/hero/pro-liquid-blob";
import {
  PRO_MOTION,
  clearProInlineStyles,
  prefersProMotionAllowed,
  scrollToProTarget,
  useFinePointer,
  useProMagnetic,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";
import {
  renderInteractiveKeywords,
  type InteractiveKeywordEntry,
} from "@/components/professional/typography/pro-interactive-keyword";
import { ProTypewriter } from "@/components/professional/typography/pro-typewriter";

const HERO_SPECIALIZATIONS = [
  "Full-Stack Developer",
  "Web Developer",
  "Laravel Developer",
  "Next.js Developer",
] as const;

const HERO_KEYWORDS: readonly InteractiveKeywordEntry[] = [
  {
    phrase: "Next.js",
    imageSrc: "/images/web-preview/pakelagi.png",
    caption: "Pakelagi · Next.js",
  },
  {
    phrase: "Laravel",
    imageSrc: "/images/web-preview/city-library.png",
    caption: "City Library · Laravel",
  },
];
import {
  getProfessionalAbout,
  getProfessionalContact,
} from "@/data/professional/shared";
import { getProfessionalUi } from "@/data/professional/ui";
import { useLocale } from "@/lib/i18n/locale-store";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { MOTION_ALLOWED_QUERY } from "@/lib/motion/motion-config";

const TOUCH_TAP_SLOP_PX = 8;

interface PendingTouchTap {
  pointerId: number;
  startX: number;
  startY: number;
}

const ProLiquidBlob = dynamic(
  () =>
    import("@/components/professional/hero/pro-liquid-blob").then(
      (mod) => mod.ProLiquidBlob,
    ),
  { ssr: false },
);

export function ProHero() {
  const locale = useLocale();
  const ui = getProfessionalUi(locale);
  const about = getProfessionalAbout(locale);
  const contact = getProfessionalContact(locale);
  const motionPaused = useProMotionDisabled();
  const isFinePointer = useFinePointer();

  const heroRef = useRef<HTMLElement>(null);
  const textParallaxRef = useRef<HTMLDivElement>(null);
  const primaryCtaRef = useRef<HTMLAnchorElement>(null);
  const guideLineRef = useRef<HTMLSpanElement>(null);
  const portraitDriftRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLImageElement>(null);
  const portraitParallaxRef = useRef<HTMLDivElement>(null);
  const pendingTouchTapRef = useRef<PendingTouchTap | null>(null);
  const frameAccentRef = useRef<HTMLDivElement>(null);
  const pointerNormRef = useRef<PointerNormTarget>({
    x: 0,
    y: 0,
    active: false,
  });
  const [blobMounted, setBlobMounted] = useState(false);
  const pendingBlobTriggerRef = useRef<BlobInitialTrigger | null>(null);
  const isFinePointerRef = useRef(isFinePointer);
  const motionPausedRef = useRef(motionPaused);
  const heroEntranceDoneRef = useRef(false);
  const idleScheduleRef = useRef<
    { kind: "idle"; id: number } | { kind: "timeout"; id: number } | null
  >(null);

  useEffect(() => {
    isFinePointerRef.current = isFinePointer;
  }, [isFinePointer]);

  useEffect(() => {
    motionPausedRef.current = motionPaused;
  }, [motionPaused]);

  const cancelIdleBlobSchedule = useCallback(() => {
    const scheduled = idleScheduleRef.current;
    if (!scheduled) return;
    idleScheduleRef.current = null;
    const cancelIdle: typeof window.cancelIdleCallback | undefined =
      window.cancelIdleCallback;
    if (scheduled.kind === "idle" && typeof cancelIdle === "function") {
      cancelIdle(scheduled.id);
    } else if (scheduled.kind === "timeout") {
      window.clearTimeout(scheduled.id);
    }
  }, []);

  const activateBlobNow = useCallback(() => {
    if (motionPausedRef.current) return;
    cancelIdleBlobSchedule();
    setBlobMounted(true);
  }, [cancelIdleBlobSchedule]);

  const scheduleIdleBlob = useCallback(() => {
    if (
      motionPausedRef.current ||
      !isFinePointerRef.current ||
      idleScheduleRef.current !== null
    ) {
      return;
    }

    const requestIdle: typeof window.requestIdleCallback | undefined =
      window.requestIdleCallback;
    if (typeof requestIdle === "function") {
      const id = requestIdle(
        () => {
          idleScheduleRef.current = null;
          if (!motionPausedRef.current && isFinePointerRef.current) {
            setBlobMounted(true);
          }
        },
        { timeout: 1200 },
      );
      idleScheduleRef.current = { kind: "idle", id };
    } else {
      const id = window.setTimeout(() => {
        idleScheduleRef.current = null;
        if (!motionPausedRef.current && isFinePointerRef.current) {
          setBlobMounted(true);
        }
      }, 250);
      idleScheduleRef.current = { kind: "timeout", id };
    }
  }, []);

  const clearPendingTouchTap = useCallback((pointerId?: number) => {
    if (
      pointerId === undefined ||
      pendingTouchTapRef.current?.pointerId === pointerId
    ) {
      pendingTouchTapRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (motionPaused) {
      cancelIdleBlobSchedule();
      pendingBlobTriggerRef.current = null;
      clearPendingTouchTap();
      return;
    }
    if (blobMounted) {
      clearPendingTouchTap();
    }
    if (isFinePointer && heroEntranceDoneRef.current && !blobMounted) {
      scheduleIdleBlob();
    }
    return () => {
      cancelIdleBlobSchedule();
      clearPendingTouchTap();
    };
  }, [
    blobMounted,
    cancelIdleBlobSchedule,
    clearPendingTouchTap,
    isFinePointer,
    motionPaused,
    scheduleIdleBlob,
  ]);

  useProMagnetic(primaryCtaRef, { maxOffset: 6 });

  const quickMoveRef = useRef<{
    portraitX: gsap.QuickToFunc;
    portraitY: gsap.QuickToFunc;
    frameX: gsap.QuickToFunc;
    frameY: gsap.QuickToFunc;
  } | null>(null);

  const transitionClass = motionPaused
    ? "transition-none"
    : "transition-[color,background-color,border-color,opacity,transform] duration-200 ease-out";

  const quickLinks = [
    ...contact.channels.filter(
      (channel) => channel.label === "GitHub" || channel.label === "LinkedIn",
    ),
    contact.primaryEmail,
  ];

  // Layered masked typography, sequenced entrance choreography, pointer quickTo & desktop scroll-out depth
  useGSAP(
    () => {
      const root = heroRef.current;
      if (!root) return;

      const maskLines = root.querySelectorAll<HTMLElement>("[data-hero-mask-line]");
      const roleEl = root.querySelector<HTMLElement>("[data-hero-role]");
      const summaryEl = root.querySelector<HTMLElement>("[data-hero-summary]");
      const ctaEl = root.querySelector<HTMLElement>("[data-hero-cta]");
      const railEl = root.querySelector<HTMLElement>("[data-hero-rail]");
      const textParallaxEl = textParallaxRef.current;
      const guideEl = guideLineRef.current;
      const portraitEl = portraitDriftRef.current;
      const parallaxEl = portraitParallaxRef.current;
      const accentEl = frameAccentRef.current;

      const clearTargets = [
        ...Array.from(maskLines),
        roleEl,
        summaryEl,
        ctaEl,
        railEl,
        textParallaxEl,
        guideEl,
        portraitEl,
        parallaxEl,
        accentEl,
      ].filter((el): el is HTMLElement => el !== null);

      if (!prefersProMotionAllowed(motionPaused)) {
        heroEntranceDoneRef.current = false;
        quickMoveRef.current = null;
        pointerNormRef.current = { x: 0, y: 0, active: false };
        clearProInlineStyles(clearTargets);
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(MOTION_ALLOWED_QUERY, () => {
        const shouldBlurHeroCopy = root.getBoundingClientRect().bottom > 0;
        const tl = gsap.timeline({
          defaults: {
            ease: PRO_MOTION.ease.editorial,
            clearProps: "transform,opacity,clipPath,filter,willChange",
          },
          onComplete: () => {
            heroEntranceDoneRef.current = true;
            scheduleIdleBlob();
          },
        });

        if (guideEl) {
          tl.fromTo(
            guideEl,
            { scaleY: 0, transformOrigin: "50% 0%", opacity: 0 },
            { scaleY: 1, opacity: 1, duration: 0.9, ease: PRO_MOTION.ease.expo, force3D: true },
            0,
          );
        }

        if (maskLines.length > 0) {
          tl.fromTo(
            maskLines,
            {
              clipPath: "inset(0% 0% 100% 0%)",
              yPercent: 105,
              opacity: 0,
            },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              yPercent: 0,
              opacity: 1,
              duration: PRO_MOTION.duration.line,
              stagger: 0.085,
              ease: PRO_MOTION.ease.expo,
              force3D: true,
            },
            0.06,
          );
        }

        if (accentEl) {
          tl.fromTo(
            accentEl,
            { scale: 0.97, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.72, force3D: true },
            0.12,
          );
        }

        if (portraitEl) {
          tl.fromTo(
            portraitEl,
            {
              clipPath: "inset(6% 0% 0% 0%)",
              scale: 1.05,
              y: 16,
              opacity: 0,
            },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              scale: 1,
              y: 0,
              opacity: 1,
              duration: 0.95,
              ease: PRO_MOTION.ease.expo,
              force3D: true,
            },
            0.14,
          );
        }

        if (roleEl) {
          tl.fromTo(
            roleEl,
            shouldBlurHeroCopy
              ? { y: 14, opacity: 0, filter: "blur(5px)" }
              : { y: 14, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ...(shouldBlurHeroCopy ? { filter: "blur(0px)" } : {}),
              duration: 0.65,
              force3D: true,
              onStart: () => {
                roleEl.style.willChange = shouldBlurHeroCopy
                  ? "transform, opacity, filter"
                  : "transform, opacity";
              },
            },
            0.22,
          );
        }

        if (summaryEl) {
          tl.fromTo(
            summaryEl,
            shouldBlurHeroCopy
              ? { y: 12, opacity: 0, filter: "blur(5px)" }
              : { y: 12, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ...(shouldBlurHeroCopy ? { filter: "blur(0px)" } : {}),
              duration: 0.68,
              force3D: true,
              onStart: () => {
                summaryEl.style.willChange = shouldBlurHeroCopy
                  ? "transform, opacity, filter"
                  : "transform, opacity";
              },
            },
            0.3,
          );
        }

        if (ctaEl) {
          tl.fromTo(
            ctaEl,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, force3D: true },
            0.38,
          );
        }

        if (railEl) {
          tl.fromTo(
            railEl,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, force3D: true },
            0.46,
          );
        }
      });

      mm.add(
        `(min-width: 1024px) and ${MOTION_ALLOWED_QUERY}`,
        () => {
          if (portraitEl && accentEl) {
            quickMoveRef.current = {
              portraitX: gsap.quickTo(portraitEl, "x", {
                duration: 0.65,
                ease: "power3.out",
              }),
              portraitY: gsap.quickTo(portraitEl, "y", {
                duration: 0.65,
                ease: "power3.out",
              }),
              frameX: gsap.quickTo(accentEl, "x", {
                duration: 0.8,
                ease: "power3.out",
              }),
              frameY: gsap.quickTo(accentEl, "y", {
                duration: 0.8,
                ease: "power3.out",
              }),
            };
          }

          const scrollOutTl = gsap.timeline({
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          });

          if (textParallaxEl) {
            scrollOutTl.to(
              textParallaxEl,
              { yPercent: -5, opacity: 0.45, ease: "none", force3D: true },
              0,
            );
          }

          if (parallaxEl) {
            scrollOutTl.to(
              parallaxEl,
              { yPercent: -10, scale: 0.97, ease: "none", force3D: true },
              0,
            );
          }

          if (guideEl) {
            scrollOutTl.to(
              guideEl,
              { scaleY: 1.06, transformOrigin: "50% 0%", ease: "none", force3D: true },
              0,
            );
          }

          return () => {
            quickMoveRef.current = null;
            scrollOutTl.scrollTrigger?.kill();
            scrollOutTl.kill();
          };
        },
      );

      return () => {
        quickMoveRef.current = null;
        mm.revert();
        clearProInlineStyles(clearTargets);
      };
    },
    { scope: heroRef, dependencies: [motionPaused] },
  );

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || motionPaused) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

    pointerNormRef.current = { x: nx, y: ny, active: true };

    if (!quickMoveRef.current) return;
    quickMoveRef.current.portraitX(nx * -9);
    quickMoveRef.current.portraitY(ny * -7);
    quickMoveRef.current.frameX(nx * 13);
    quickMoveRef.current.frameY(ny * 10);
  }

  function handlePointerLeave(event: ReactPointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    pointerNormRef.current = { x: 0, y: 0, active: false };
    if (!quickMoveRef.current) return;
    quickMoveRef.current.portraitX(0);
    quickMoveRef.current.portraitY(0);
    quickMoveRef.current.frameX(0);
    quickMoveRef.current.frameY(0);
  }

  function handleSectionJump(
    event: ReactMouseEvent<HTMLAnchorElement>,
    href: string,
  ) {
    if (scrollToProTarget(href, motionPaused)) {
      event.preventDefault();
    }
  }

  function queueInitialPortraitTrigger(
    clientX: number,
    clientY: number,
    target: HTMLDivElement,
    sticky: boolean,
  ) {
    const rect = target.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      pendingBlobTriggerRef.current = {
        x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
        y: Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height)),
        sticky,
      };
    } else {
      pendingBlobTriggerRef.current = { x: 0.5, y: 0.56, sticky };
    }
    activateBlobNow();
  }

  function handlePortraitPointerEnter(event: ReactPointerEvent<HTMLDivElement>) {
    if (motionPaused || blobMounted || event.pointerType !== "mouse") return;
    queueInitialPortraitTrigger(
      event.clientX,
      event.clientY,
      event.currentTarget,
      false,
    );
  }

  function handlePortraitPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (motionPaused || blobMounted || event.pointerType === "mouse") return;
    pendingTouchTapRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };
  }

  function handlePortraitPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse") return;
    const pending = pendingTouchTapRef.current;
    if (!pending || event.pointerId !== pending.pointerId) return;
    if (
      Math.hypot(
        event.clientX - pending.startX,
        event.clientY - pending.startY,
      ) > TOUCH_TAP_SLOP_PX
    ) {
      pendingTouchTapRef.current = null;
    }
  }

  function handlePortraitPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse") return;
    const pending = pendingTouchTapRef.current;
    if (!pending || event.pointerId !== pending.pointerId) return;
    pendingTouchTapRef.current = null;

    if (motionPaused || blobMounted) return;
    if (
      Math.hypot(
        event.clientX - pending.startX,
        event.clientY - pending.startY,
      ) > TOUCH_TAP_SLOP_PX
    ) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    if (
      rect.width <= 0 ||
      rect.height <= 0 ||
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      return;
    }

    queueInitialPortraitTrigger(
      event.clientX,
      event.clientY,
      event.currentTarget,
      true,
    );
  }

  function handlePortraitPointerCancel(
    event: ReactPointerEvent<HTMLDivElement>,
  ) {
    if (event.pointerType === "mouse") return;
    clearPendingTouchTap(event.pointerId);
  }

  function handlePortraitPointerLeave(
    event: ReactPointerEvent<HTMLDivElement>,
  ) {
    if (event.pointerType === "mouse") return;
    clearPendingTouchTap(event.pointerId);
  }

  function handlePortraitKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (motionPaused || blobMounted) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    pendingBlobTriggerRef.current = { x: 0.5, y: 0.56, sticky: true };
    activateBlobNow();
  }

  const nameParts = ui.hero.name.trim().split(/\s+/);
  const firstName = nameParts[0] ?? "Hilmy";
  const lastName = nameParts.slice(1).join(" ") || "Putra";

  return (
    <section
      ref={heroRef}
      id="home"
      aria-labelledby="pro-home-title"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-x-clip border-b border-[var(--pro-hairline)] bg-[var(--pro-near-black)]"
    >
      {/* Isolated Native Canvas 2D Atmosphere + Static CSS Fallback */}
      <ProAtmosphereCanvas pointerRef={pointerNormRef} />

      {/* Subtle Architectural Backdrop Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="pro-container relative h-full">
          <span
            ref={guideLineRef}
            className="hidden lg:block absolute top-0 bottom-0 left-[58%] w-px bg-[var(--pro-hairline)]/60"
          />
        </div>
      </div>

      <div className="pro-container relative flex min-h-[calc(100svh-var(--pro-nav-height))] flex-col justify-between gap-10 pt-8 pb-8 sm:pt-10 sm:pb-10 lg:pt-12 lg:pb-10">
        {/* Centerpiece Composition: Layered Oversized Display Typography + Cinematic Portrait */}
        <div className="relative grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-0 my-auto">
          {/* Left Typographic Narrative (controlled overlap over portrait left edge on md+) */}
          <div
            ref={textParallaxRef}
            className="relative z-20 order-2 md:order-1 md:col-span-7 lg:col-span-7 md:-mr-14 lg:-mr-20 flex flex-col items-start gap-6"
          >
            <h1
              id="pro-home-title"
              className="pro-display-hero uppercase text-[var(--pro-ivory)]"
            >
              <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                <span data-hero-mask-line className="block">
                  {firstName}
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                <span
                  data-hero-mask-line
                  className="block text-[var(--pro-lime)] md:pl-12 lg:pl-20"
                >
                  {lastName}
                </span>
              </span>
            </h1>

            <div className="flex flex-col gap-4 max-w-xl md:bg-[var(--pro-near-black)]/82 md:pr-6 md:py-3">
              <p
                data-hero-role
                className="font-sans text-lg sm:text-xl lg:text-2xl font-medium tracking-tight text-[var(--pro-ivory)] leading-snug"
              >
                <ProTypewriter words={HERO_SPECIALIZATIONS} />
              </p>

              <p
                data-hero-summary
                className="font-sans text-sm sm:text-base leading-relaxed text-[var(--pro-ivory-muted)] text-pretty"
              >
                {renderInteractiveKeywords(ui.hero.summary, HERO_KEYWORDS)}
              </p>
            </div>

            {/* Primary Actions & Verified Channels */}
            <div
              data-hero-cta
              className="flex flex-wrap items-center gap-4 pt-1"
            >
              <Link
                ref={primaryCtaRef}
                href="#projects"
                data-cursor="open"
                onClick={(event) => handleSectionJump(event, "#projects")}
                className={`pro-arrow-link inline-flex min-h-12 items-center gap-3 bg-[var(--pro-signal)] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pro-near-black)] hover:bg-[var(--pro-lime)] ${transitionClass}`}
              >
                <span>{ui.hero.primaryCta}</span>
                <span aria-hidden="true" className="pro-arrow-e">
                  →
                </span>
              </Link>

              <Link
                href="#contact"
                data-cursor="open"
                onClick={(event) => handleSectionJump(event, "#contact")}
                className={`inline-flex min-h-12 items-center gap-2.5 border border-[var(--pro-hairline-strong)] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pro-ivory)] hover:border-[var(--pro-lime)] hover:text-[var(--pro-lime)] ${transitionClass}`}
              >
                <span>{ui.hero.secondaryCta}</span>
              </Link>
            </div>
          </div>

          {/* Right Portrait Stage */}
          <div className="relative z-10 order-1 md:order-2 md:col-span-5 lg:col-span-5 flex justify-center md:justify-end">
            <div className="relative w-full max-w-[250px] sm:max-w-[300px] md:max-w-[390px] lg:max-w-[440px]">
              {/* Abstract Framing Wire & Signal Corner Mark */}
              <div
                ref={frameAccentRef}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2.5 sm:-inset-4 border border-[var(--pro-hairline)]"
              >
                <span className="absolute -top-px -left-px h-4 w-4 border-t-2 border-l-2 border-[var(--pro-lime)]" />
                <span className="absolute -right-px -bottom-px h-4 w-4 border-r-2 border-b-2 border-[var(--pro-signal)]" />
              </div>

              <div ref={portraitParallaxRef}>
                <div
                  ref={portraitDriftRef}
                  tabIndex={motionPaused ? undefined : 0}
                  aria-label={motionPaused ? undefined : ui.hero.photoAlt}
                  data-cursor="view"
                  onPointerEnter={handlePortraitPointerEnter}
                  onPointerDown={handlePortraitPointerDown}
                  onPointerMove={handlePortraitPointerMove}
                  onPointerUp={handlePortraitPointerUp}
                  onPointerCancel={handlePortraitPointerCancel}
                  onPointerLeave={handlePortraitPointerLeave}
                  onLostPointerCapture={handlePortraitPointerCancel}
                  onKeyDown={handlePortraitKeyDown}
                  className="relative aspect-[4/4.6] sm:aspect-[3/4] w-full overflow-hidden bg-[var(--pro-surface-1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--pro-lime)]"
                >
                  <Image
                    ref={portraitImgRef}
                    src="/images/profile/hilmy-portrait.jpg"
                    alt={ui.hero.photoAlt}
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(max-width: 639px) 250px, (max-width: 767px) 300px, (max-width: 1279px) 390px, 440px"
                    className="object-cover object-[50%_18%] contrast-[1.04] brightness-[0.94] select-none"
                  />

                  {!motionPaused && blobMounted && (
                    <ProLiquidBlob
                      src="/images/profile/hilmy-portrait.jpg"
                      sizes="(max-width: 639px) 250px, (max-width: 767px) 300px, (max-width: 1279px) 390px, 440px"
                      portraitRef={portraitDriftRef}
                      portraitImgRef={portraitImgRef}
                      initialTriggerRef={pendingBlobTriggerRef}
                    />
                  )}

                  {/* Cinematic Edge Vignette blending into Near Black */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[var(--pro-near-black)] via-transparent to-[var(--pro-near-black)]/25 opacity-80"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden md:block absolute inset-y-0 left-0 z-[2] w-24 bg-gradient-to-r from-[var(--pro-near-black)]/75 to-transparent"
                  />

                  {/* Subtle Editorial Frame Annotation */}
                  <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-[2] flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--pro-ivory-muted)]">
                      HP // {about.sidebar.explorationValue}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Editorial Rail: Verified Channels & Scroll Cue */}
        <div
          data-hero-rail
          className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--pro-hairline)] pt-5"
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {quickLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                data-cursor="open"
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className={`pro-arrow-link inline-flex min-h-11 min-w-11 lg:min-h-10 lg:min-w-0 items-center justify-center gap-1.5 font-mono text-xs uppercase tracking-[0.1em] text-[var(--pro-ivory-muted)] hover:text-[var(--pro-lime)] ${transitionClass}`}
              >
                <span>{item.label}</span>
                {item.external && (
                  <span
                    aria-hidden="true"
                    className="pro-arrow-ne text-[var(--pro-signal)]"
                  >
                    ↗
                  </span>
                )}
              </a>
            ))}
          </div>

          <Link
            href="#about"
            data-cursor="open"
            onClick={(event) => handleSectionJump(event, "#about")}
            className={`pro-arrow-link inline-flex min-h-11 lg:min-h-10 items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--pro-ivory-muted)] hover:text-[var(--pro-lime)] ${transitionClass}`}
          >
            <span>{ui.hero.scrollCue}</span>
            <span
              aria-hidden="true"
              className="pro-arrow-s inline-flex h-5 w-5 items-center justify-center border border-[var(--pro-hairline-strong)] text-[var(--pro-lime)]"
            >
              ↓
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
