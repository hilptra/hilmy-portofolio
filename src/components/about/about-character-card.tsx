"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PixelHeroGuardian } from "@/components/pixel-sprites/pixel-hero-guardian";
import { CollectiblePickup } from "@/components/rpg/collectible-pickup";
import { useRpgTilt } from "@/components/rpg/motion/use-rpg-tilt";
import { useTranslations } from "@/lib/i18n/use-translations";
import { useDocumentVisible } from "@/lib/motion/global-motion";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

type PortraitFrame = "idle" | "smile" | "talk";

interface AboutCharacterCardProps {
  roleValue: string;
  educationValue: string;
  explorationValue: string;
}

export function AboutCharacterCard({
  roleValue,
  educationValue,
  explorationValue,
}: AboutCharacterCardProps) {
  const { locale, t } = useTranslations();
  const dialogueLines =
    locale === "id"
      ? [
          `"${roleValue} — antarmuka, API, dan basis data."`,
          `"Mendalami ${explorationValue}."`,
        ]
      : [
          `"${roleValue} — interfaces, APIs, and databases."`,
          `"Exploring ${explorationValue}."`,
        ];

  const motionDisabled = useRpgMotionDisabled();
  const docVisible = useDocumentVisible();
  const cardRef = useRef<HTMLElement>(null);
  const [dialogueIdx, setDialogueIdx] = useState(0);

  useRpgTilt(cardRef);
  const [isHovered, setIsHovered] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [talkStep, setTalkStep] = useState<number | null>(null);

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
    setHasInteracted(true);
    setDialogueIdx((prev) => (prev + 1) % dialogueLines.length);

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
          type="button"
          onMouseEnter={() => {
            setHasInteracted(true);
            setIsHovered(true);
          }}
          onMouseLeave={() => setIsHovered(false)}
          onClick={handlePortraitClick}
          aria-label="Interact with Hilmy Putra character portrait to cycle profile dialogue"
          className="group relative w-full max-w-55 sm:max-w-60 lg:max-w-47 xl:max-w-52 mx-auto aspect-square rounded-sm overflow-hidden border-2 border-turquoise hover:border-pixel-yellow bg-midnight-navy transition-colors duration-120 cursor-pointer"
        >
          <div className="relative w-full h-full animate-char-breathe group-hover:scale-[1.03] transition-transform duration-200">
            <Image
              src="/images/about-character-portrait.png"
              alt="Pixel-art character portrait of Hilmy Putra"
              width={512}
              height={512}
              sizes="(max-width: 640px) 220px, 208px"
              className={`absolute inset-0 w-full h-full object-cover ${
                activeFrame === "idle" ? "opacity-100" : "opacity-0"
              }`}
            />
            {hasInteracted && (
              <>
                <Image
                  src="/images/about-character-portrait-smile.png"
                  alt=""
                  width={512}
                  height={512}
                  sizes="(max-width: 640px) 220px, 208px"
                  aria-hidden="true"
                  className={`absolute inset-0 w-full h-full object-cover ${
                    activeFrame === "smile" ? "opacity-100" : "opacity-0"
                  }`}
                />
                <Image
                  src="/images/about-character-portrait-talk.png"
                  alt=""
                  width={512}
                  height={512}
                  sizes="(max-width: 640px) 220px, 208px"
                  aria-hidden="true"
                  className={`absolute inset-0 w-full h-full object-cover ${
                    activeFrame === "talk" ? "opacity-100" : "opacity-0"
                  }`}
                />
              </>
            )}
          </div>
          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-xs bg-midnight-navy/90 border border-pixel-yellow font-label text-label-sm text-pixel-yellow">
            {t.about.tapToTalk}
          </span>
        </button>

        <div
          aria-live="polite"
          className="p-2.5 rounded-sm bg-warm-cream text-midnight-navy border-2 border-sky-blue flex items-start gap-2"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="text-deep-blue shrink-0 mt-0.5"
          >
            <path
              d="M2.5 3.5H13.5V10.5H6L3 13V10.5H2.5V3.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
          <p className="font-body text-body-sm text-midnight-navy">
            {dialogueLines[dialogueIdx]}
          </p>
        </div>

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
