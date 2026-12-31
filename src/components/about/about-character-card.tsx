"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PixelHeroGuardian } from "@/components/pixel-sprites/pixel-hero-guardian";
import { CollectiblePickup } from "@/components/rpg/collectible-pickup";
import { useRpgTilt } from "@/components/rpg/motion/use-rpg-tilt";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useDocumentVisible } from "@/lib/motion/global-motion";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";
import { usePortfolioTheme } from "@/lib/theme/theme-store";

const loadRpgLiquidBlob = () =>
  import("@/components/rpg/about/rpg-liquid-blob").then(
    (mod) => mod.RpgLiquidBlob,
  );

const RpgLiquidBlob = dynamic(loadRpgLiquidBlob, { ssr: false });

let liquidBlobPreloadStarted = false;

function preloadRpgLiquidBlob(): void {
  if (liquidBlobPreloadStarted) return;
  liquidBlobPreloadStarted = true;
  void loadRpgLiquidBlob();
}

const PORTRAIT_BASE_SRC = "/images/profile/hilmy-portrait-v2.jpg";
const PORTRAIT_PIXEL_SRC = "/images/profile/hilmy-pixel-v2.jpg";
const PORTRAIT_PIXEL_PINK_SRC = "/images/profile/hilmy-pixel-pink.jpg";
const PORTRAIT_SIZES = "(max-width: 1023px) 90vw, 340px";

type PortraitFrame = "idle" | "smile" | "talk";

interface AboutCharacterCardProps {
  roleValue: string;
  educationValue: string;
  explorationValue?: string;
}

export function AboutCharacterCard({
  roleValue,
  educationValue,
}: AboutCharacterCardProps) {
  const { t } = useTranslations();
  const theme = usePortfolioTheme();
  const pixelPortraitSrc =
    theme === "pink" ? PORTRAIT_PIXEL_PINK_SRC : PORTRAIT_PIXEL_SRC;

  const motionDisabled = useRpgMotionDisabled();
  const docVisible = useDocumentVisible();
  const cardRef = useRef<HTMLElement>(null);
  const portraitBtnRef = useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [talkStep, setTalkStep] = useState<number | null>(null);
  const [blobMounted, setBlobMounted] = useState(false);

  useRpgTilt(cardRef, {
    maxTilt: 3.5,
    perspective: 1000,
    hoverScale: 1.006,
    smoothing: 0.15,
  });

  useEffect(() => {
    if (motionDisabled || blobMounted || liquidBlobPreloadStarted) return;

    let idleId: number | null = null;
    let settleTimerId: number | null = null;
    let fallbackTimerId: number | null = null;
    let disposed = false;

    const clearPending = () => {
      if (settleTimerId !== null) {
        window.clearTimeout(settleTimerId);
        settleTimerId = null;
      }
      if (fallbackTimerId !== null) {
        window.clearTimeout(fallbackTimerId);
        fallbackTimerId = null;
      }
      if (idleId !== null && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
        idleId = null;
      }
    };

    const scheduleIdlePreload = () => {
      if (disposed || liquidBlobPreloadStarted) return;
      if (document.visibilityState !== "visible") return;

      settleTimerId = window.setTimeout(() => {
        settleTimerId = null;
        if (disposed || liquidBlobPreloadStarted) return;
        if (document.visibilityState !== "visible") return;

        if (typeof window.requestIdleCallback === "function") {
          idleId = window.requestIdleCallback(
            () => {
              idleId = null;
              if (!disposed && document.visibilityState === "visible") {
                preloadRpgLiquidBlob();
              }
            },
            { timeout: 3500 },
          );
        } else {
          fallbackTimerId = window.setTimeout(() => {
            fallbackTimerId = null;
            if (!disposed && document.visibilityState === "visible") {
              preloadRpgLiquidBlob();
            }
          }, 500);
        }
      }, 1000);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        if (!liquidBlobPreloadStarted && settleTimerId === null && idleId === null && fallbackTimerId === null) {
          scheduleIdlePreload();
        }
      } else {
        clearPending();
      }
    };

    const onLoad = () => {
      scheduleIdlePreload();
    };

    if (document.readyState === "complete") {
      scheduleIdlePreload();
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      window.removeEventListener("load", onLoad);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      clearPending();
    };
  }, [blobMounted, motionDisabled]);

  useEffect(() => {
    if (motionDisabled || blobMounted) return;
    const btn = portraitBtnRef.current;
    if (!btn || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setBlobMounted(true);
            io.disconnect();
            break;
          }
        }
      },
      { rootMargin: "120px", threshold: 0.01 },
    );
    io.observe(btn);
    return () => io.disconnect();
  }, [blobMounted, motionDisabled]);

  const talkIntervalRef = useRef<number | null>(null);
  const talkStopTimerRef = useRef<number | null>(null);

  const clearTalkTimers = () => {
    if (talkIntervalRef.current !== null) {
      window.clearInterval(talkIntervalRef.current);
      talkIntervalRef.current = null;
    }
    if (talkStopTimerRef.current !== null) {
      window.clearTimeout(talkStopTimerRef.current);
      talkStopTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTalkTimers();
    };
  }, []);

  useEffect(() => {
    if (!motionDisabled && docVisible) return;
    clearTalkTimers();
    const resetRaf = window.requestAnimationFrame(() => {
      setTalkStep((prev) => (prev === null ? prev : null));
    });
    return () => window.cancelAnimationFrame(resetRaf);
  }, [docVisible, motionDisabled]);

  function handlePortraitClick() {
    if (!motionDisabled && !blobMounted) {
      setBlobMounted(true);
    }

    clearTalkTimers();

    if (motionDisabled || !docVisible) {
      setTalkStep(0);
      talkStopTimerRef.current = window.setTimeout(() => {
        setTalkStep(null);
        talkStopTimerRef.current = null;
      }, 900);
      return;
    }

    setTalkStep(0);
    talkIntervalRef.current = window.setInterval(() => {
      setTalkStep((prev) => (prev === null ? 0 : prev + 1));
    }, 150);

    talkStopTimerRef.current = window.setTimeout(() => {
      if (talkIntervalRef.current !== null) {
        window.clearInterval(talkIntervalRef.current);
        talkIntervalRef.current = null;
      }
      setTalkStep(null);
      talkStopTimerRef.current = null;
    }, 1400);
  }

  let activeFrame: PortraitFrame = "idle";
  if (talkStep !== null) {
    if (motionDisabled) {
      activeFrame = "smile";
    } else {
      const cycle: PortraitFrame[] = ["talk", "smile", "talk", "idle"];
      activeFrame = cycle[talkStep % cycle.length] ?? "smile";
    }
  } else if (isHovered) {
    activeFrame = "smile";
  }

  return (
    <div data-scrub="left" className="col-span-12 lg:col-span-4 flex">
      <article
        ref={cardRef}
        data-pixel-frame
        className="w-full rounded bg-deep-blue border-2 border-turquoise rpg-shadow rpg-tilt-card p-3.5 sm:p-4 flex flex-col justify-between gap-2.5"
      >
        <span aria-hidden="true" className="rpg-tilt-highlight" />
      <div className="flex flex-col gap-2.5">
        <header className="flex items-center justify-between gap-gutter-sm pb-2 border-b border-outline-variant">
          <span className="font-label text-label-md text-pixel-yellow">
            {t.about.playerTag}
          </span>
          <div className="flex items-center gap-gutter-sm">
            <PixelHeroGuardian
              hero="ironman"
              ariaLabel={t.about.ironManAria}
              className="animate-float-slow min-w-11 min-h-11 p-2.5 -m-2.5"
              spriteClassName="w-6 h-6"
            />
            <span className="px-2 py-0.5 rounded-xs bg-meadow-green text-midnight-navy font-label text-label-sm transition-colors duration-120">
              {talkStep !== null
                ? "TALKING!"
                : isHovered
                  ? "READY!"
                  : "ACTIVE"}
            </span>
          </div>
        </header>

        <button
          ref={portraitBtnRef}
          type="button"
          data-cursor="INSPECT"
          data-expression={activeFrame}
          onMouseEnter={() => {
            if (!motionDisabled && !blobMounted) {
              setBlobMounted(true);
            }
            setIsHovered(true);
          }}
          onMouseLeave={() => setIsHovered(false)}
          onClick={handlePortraitClick}
          aria-label="Interact with Hilmy Putra character portrait"
          className="group relative w-full aspect-square rounded-sm overflow-hidden border-2 border-turquoise hover:border-pixel-yellow bg-midnight-navy transition-colors duration-120 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow"
        >
          <div className="relative w-full h-full animate-char-breathe group-hover:scale-[1.03] transition-transform duration-200">
            <Image
              src={pixelPortraitSrc}
              alt="Portrait of Hilmy Putra"
              width={1085}
              height={1450}
              sizes={PORTRAIT_SIZES}
              className="absolute inset-0 w-full h-full object-cover object-[50%_60%]"
            />
            {blobMounted && !motionDisabled && (
              <RpgLiquidBlob
                baseSrc={pixelPortraitSrc}
                pixelSrc={PORTRAIT_BASE_SRC}
                sizes={PORTRAIT_SIZES}
                portraitRef={portraitBtnRef}
              />
            )}
          </div>
        </button>

        <div className="flex flex-col gap-0.5">
          <h3 className="font-display text-display-md text-warm-cream">
            Hilmy Putra
          </h3>
          <p className="font-label text-label-md text-sky-blue">
            {t.about.rolePrefix} {roleValue}
          </p>
        </div>
      </div>

      <div className="pt-2 border-t border-outline-variant flex items-end justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-label-sm text-sunset-orange">
            {t.about.educationHeading}
          </span>
          <p className="font-body text-body-sm text-warm-cream">
            {educationValue}
          </p>
        </div>
        <CollectiblePickup id="arc-reactor" className="shrink-0" />
      </div>
      </article>
    </div>
  );
}
