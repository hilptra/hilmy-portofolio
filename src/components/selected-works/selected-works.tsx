import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { selectedWorksContent } from "@/data/projects";
import { ProjectShowcase } from "./project-showcase";

export function SelectedWorks() {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="surface-light border-t border-border"
    >
      <ScrollReveal className="container-page section-space flex flex-col gap-12 lg:gap-16">
        {/* Top editorial rule */}
        <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
          <p className="flex items-center gap-3 font-mono text-caption uppercase text-muted">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent"
            />
            {selectedWorksContent.sectionIndex}
          </p>
          <p className="font-mono text-caption uppercase text-muted">
            {selectedWorksContent.eyebrow}
          </p>
        </div>

        {/* Asymmetric headline row */}
        <div
          data-reveal
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-12"
        >
          <h2
            id="work-title"
            className="font-display text-section lg:col-span-8"
          >
            {selectedWorksContent.headlineLines[0]}
            <br />
            <span className="text-muted">
              {selectedWorksContent.headlineLines[1]}
            </span>
          </h2>

          <p className="max-w-[34ch] text-muted lg:col-span-4 lg:justify-self-end">
            {selectedWorksContent.introNote}
          </p>
        </div>

        <ProjectShowcase projects={selectedWorksContent.projects} />
      </ScrollReveal>
    </section>
  );
}
