import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { expertiseContent } from "@/data/expertise";
import { TechExplorer } from "./tech-explorer";

export function Expertise() {
  return (
    <section
      id="expertise"
      aria-labelledby="expertise-title"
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
            {expertiseContent.sectionIndex}
          </p>
          <p className="font-mono text-caption uppercase text-muted">
            {expertiseContent.eyebrow}
          </p>
        </div>

        {/* Asymmetric headline & editorial note */}
        <div
          data-reveal
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-12"
        >
          <h2
            id="expertise-title"
            className="font-display text-section lg:col-span-8"
          >
            {expertiseContent.headlineLines[0]}
            <br />
            {expertiseContent.headlineLines[1]}
            <br />
            <span className="text-accent">
              {expertiseContent.headlineLines[2]}
            </span>
          </h2>

          <p className="max-w-[34ch] text-muted lg:col-span-4 lg:justify-self-end">
            {expertiseContent.introNote}
          </p>
        </div>

        <TechExplorer
          categories={expertiseContent.categories}
          allDescription={expertiseContent.allCategoryDescription}
        />
      </ScrollReveal>
    </section>
  );
}
