"use client";

import Image from "next/image";
import { useState } from "react";
import { PixelHeroGuardian } from "@/components/pixel-sprites/pixel-hero-guardian";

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
  const dialogueLines = [
    `"Focused on ${roleValue} — connecting interfaces, APIs, and relational databases."`,
    `"Currently studying ${educationValue}."`,
    `"Actively exploring ${explorationValue} in real-world builds."`,
  ];

  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <article className="col-span-12 lg:col-span-4 rounded bg-deep-blue border-2 border-turquoise rpg-shadow p-gutter-lg flex flex-col justify-between gap-gutter-md">
      <div className="flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
          <span className="font-label text-label-md text-pixel-yellow">
            PLAYER_01
          </span>
          <div className="flex items-center gap-gutter-sm">
            <PixelHeroGuardian
              hero="ironman"
              ariaLabel="Iron Man hovering companion — click to interact"
              className="animate-float-slow min-w-11 min-h-11 p-2 -m-2"
              spriteClassName="w-7 h-7"
            />
            <span className="px-2 py-0.5 rounded-xs bg-meadow-green text-midnight-navy font-label text-label-sm transition-colors duration-120">
              {isHovered ? "READY!" : "ACTIVE"}
            </span>
          </div>
        </header>

        <button
          type="button"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={() =>
            setDialogueIdx((prev) => (prev + 1) % dialogueLines.length)
          }
          aria-label="Interact with Hilmy Putra character portrait to cycle profile dialogue"
          className="group relative w-full rounded-sm overflow-hidden border-2 border-turquoise hover:border-pixel-yellow bg-midnight-navy transition-colors duration-120 cursor-pointer"
        >
          <Image
            src="/images/about-character-portrait.png"
            alt="Pixel-art character portrait of Hilmy Putra"
            width={1024}
            height={1024}
            className="w-full aspect-square object-cover animate-char-breathe group-hover:scale-[1.03] transition-transform duration-200"
          />
          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-xs bg-midnight-navy/90 border border-pixel-yellow font-label text-label-sm text-pixel-yellow">
            Tap to Talk
          </span>
        </button>

        <div
          aria-live="polite"
          className="p-gutter-sm rounded-sm bg-warm-cream text-midnight-navy border-2 border-sky-blue flex items-start gap-2"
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

        <div className="flex flex-col gap-gutter-xs">
          <h3 className="font-display text-display-md text-warm-cream">
            Hilmy Putra
          </h3>
          <p className="font-label text-label-md text-sky-blue">
            Class: {roleValue}
          </p>
        </div>
      </div>

      <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-sunset-orange">
          EDUCATION GUILD
        </span>
        <p className="font-body text-body-sm text-warm-cream">
          {educationValue}
        </p>
      </div>
    </article>
  );
}
