import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { journeyContent } from "@/data/journey";
import { JourneyTimeline } from "./journey-timeline";

export function Journey() {
  return (
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="surface-dark border-t border-border"
    >
      <ScrollReveal className="container-page section-space flex flex-col gap-12 lg:gap-16">
        {/* Top editorial rule */}
        <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
          <p className="flex items-center gap-3 font-mono text-caption uppercase text-muted">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent"
            />
            {journeyContent.sectionIndex}
          </p>
          <p className="font-mono text-caption uppercase text-muted">
            {journeyContent.eyebrow}
          </p>
        </div>

        {/* Asymmetric headline & editorial note */}
        <div
          data-reveal
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-12"
        >
          <h2
            id="journey-title"
            className="font-display text-section lg:col-span-8"
          >
            {journeyContent.headlineLines[0]}
            <br />
            {journeyContent.headlineLines[1]}
            <br />
            <span className="text-accent">
              {journeyContent.headlineLines[2]}
            </span>
          </h2>

          <p className="max-w-[34ch] text-muted lg:col-span-4 lg:justify-self-end">
            {journeyContent.reflection}
          </p>
        </div>

        <JourneyTimeline entries={journeyContent.entries} />
      </ScrollReveal>
    </section>
  );
}
