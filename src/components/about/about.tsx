import Image from "next/image";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { aboutContent } from "@/data/about";
import { AboutCharacterCard } from "./about-character-card";

const principleBorders = [
  "border-sky-blue",
  "border-turquoise",
  "border-coral-red",
] as const;

const principleBadges = [
  "bg-sky-blue text-midnight-navy",
  "bg-turquoise text-midnight-navy",
  "bg-coral-red text-midnight-navy",
] as const;

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative overflow-hidden bg-dark-teal"
    >
      {/* Integrated Village Pixel-Art Backdrop, Architecture & Pine Horizon */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <Image
          src="/images/about-village-bg.png"
          alt=""
          fill
          unoptimized
          sizes="100vw"
          className="pixel-env-bg"
        />
        <div className="absolute inset-0 env-scrim-about" />
        <div className="container-page pt-6 flex items-end justify-between opacity-55">
          {/* Pixel Village Cottage Silhouette (Left) */}
          <div className="hidden md:flex items-end gap-3">
            <div className="w-4 h-10 bg-meadow-green/60 border border-midnight-navy" />
            <div className="flex flex-col items-center">
              <div className="w-16 h-4 bg-coral-red/70 border border-midnight-navy" />
              <div className="w-14 h-9 bg-deep-blue border border-midnight-navy flex items-center justify-around px-1">
                <span className="w-3 h-3 bg-pixel-yellow/80" />
                <span className="w-3 h-4 bg-sunset-orange/70 self-end" />
              </div>
            </div>
          </div>
          {/* Village Lantern & Pine Silhouette (Right) */}
          <div className="hidden md:flex items-end gap-4">
            <div className="w-2 h-8 bg-outline-variant relative">
              <span className="absolute -top-2 -left-1 w-4 h-3 bg-pixel-yellow/80" />
            </div>
            <div className="w-5 h-12 bg-meadow-green/55 border border-midnight-navy" />
            <div className="w-4 h-8 bg-turquoise/50 border border-midnight-navy" />
          </div>
        </div>
      </div>

      <ScrollReveal className="relative z-10 container-page section-space">
        <div
          data-reveal
          className="inline-flex flex-col gap-gutter-xs mb-gutter-xl px-gutter-md py-gutter-sm rounded bg-midnight-navy/85 border border-turquoise/40 rpg-shadow"
        >
          <span className="font-label text-label-md text-meadow-green">
            {"// CHARACTER PROFILE"}
          </span>
          <h2
            id="about-title"
            className="font-display text-display-lg text-warm-cream"
          >
            Player Status &amp; Lore
          </h2>
        </div>

        <div className="grid grid-cols-12 gap-gutter-lg items-stretch">
          {/* Character Avatar Card (4 cols) */}
          <AboutCharacterCard
            roleValue={aboutContent.sidebar.roleValue}
            educationValue={aboutContent.sidebar.educationValue}
            explorationValue={aboutContent.sidebar.explorationValue}
          />

          {/* Biography & Philosophy Dialogue Panel (8 cols) */}
          <div className="col-span-12 lg:col-span-8 flex flex-col gap-gutter-lg">
            <article
              data-reveal
              className="rounded bg-deep-blue border-2 border-sunset-orange rpg-shadow p-6 sm:p-gutter-xl flex flex-col gap-gutter-md"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-sunset-orange">
                  ADVENTURER BIOGRAPHY
                </span>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                  className="text-pixel-yellow shrink-0"
                >
                  <path
                    d="M3 4.5C3 3.95 3.45 3.5 4 3.5H9.5V16.5H4C3.45 16.5 3 16.05 3 15.5V4.5ZM10.5 3.5H16C16.55 3.5 17 3.95 17 4.5V15.5C17 16.05 16.55 16.5 16 16.5H10.5V3.5Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>

              {aboutContent.paragraphs.map((paragraph, idx) => (
                <p
                  key={paragraph}
                  className={
                    idx === 0
                      ? "font-body text-body-lg text-warm-cream text-pretty"
                      : "font-body text-body-md text-on-surface-variant text-pretty"
                  }
                >
                  {paragraph}
                </p>
              ))}

              {/* Philosophy Box (Warm Cream Highlight Panel) */}
              <div className="mt-gutter-xs p-gutter-md rounded-sm bg-warm-cream text-midnight-navy border-2 border-coral-red flex items-start gap-gutter-md">
                <span
                  aria-hidden="true"
                  className="w-8 h-8 rounded-xs bg-coral-red text-warm-cream flex items-center justify-center shrink-0 mt-0.5 font-display text-lg"
                >
                  &ldquo;
                </span>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-deep-blue">
                    ENGINEERING FOCUS
                  </span>
                  <p className="font-body text-body-md text-midnight-navy">
                    {aboutContent.headlineLines.join(" ")}
                  </p>
                </div>
              </div>
            </article>

            {/* Core Principles & Exploration (2x2 Grid) */}
            <div
              data-reveal-group
              className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md flex-1"
            >
              {aboutContent.principles.map((principle, idx) => (
                <div
                  key={principle.index}
                  className={`rounded bg-deep-blue border-2 ${
                    principleBorders[idx] ?? "border-sky-blue"
                  } p-gutter-md flex items-start gap-gutter-md`}
                >
                  <span
                    className={`w-10 h-10 rounded-sm ${
                      principleBadges[idx] ?? "bg-sky-blue text-midnight-navy"
                    } flex items-center justify-center shrink-0 font-label text-label-md font-semibold`}
                  >
                    {principle.index}
                  </span>
                  <div>
                    <h3 className="font-headline text-headline-md font-semibold text-warm-cream">
                      {principle.title}
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {principle.summary}
                    </p>
                  </div>
                </div>
              ))}

              <div className="rounded bg-deep-blue border-2 border-lavender p-gutter-md flex items-start gap-gutter-md">
                <span className="w-10 h-10 rounded-sm bg-lavender text-midnight-navy flex items-center justify-center shrink-0 font-label text-label-md font-semibold">
                  04
                </span>
                <div>
                  <h3 className="font-headline text-headline-md font-semibold text-warm-cream">
                    {aboutContent.sidebar.explorationLabel}
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {aboutContent.sidebar.explorationValue}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Seamless Terrain Transition: Village Cobblestone Path into Tech Workshop */}
      <div className="pointer-events-none relative z-10 w-full" aria-hidden="true">
        <div className="h-3 w-full pixel-cobble-path border-t-2 border-midnight-navy" />
        <div className="h-6 w-full bg-midnight-navy/95 flex items-center justify-between px-6 sm:px-16">
          <div className="flex items-center gap-2 -mt-3">
            <span className="w-4 h-3 bg-sunset-orange/80 border border-midnight-navy" />
            <span className="w-10 h-1.5 bg-turquoise/70" />
          </div>
          <span className="w-3 h-3 bg-pixel-yellow/80 border border-midnight-navy -mt-2" />
          <div className="flex items-center gap-2 -mt-3">
            <span className="w-10 h-1.5 bg-sky-blue/70" />
            <span className="w-4 h-3 bg-turquoise/80 border border-midnight-navy" />
          </div>
        </div>
      </div>
    </section>
  );
}
