import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { journeyContent } from "@/data/journey";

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

        {/* Asymmetric editorial layout: 5-col headline anchor + 7-col distinct entries */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
          <div data-reveal className="flex flex-col gap-6 lg:col-span-5">
            <h2 id="journey-title" className="font-display text-section">
              {journeyContent.headlineLines[0]}
              <br />
              {journeyContent.headlineLines[1]}
              <br />
              <span className="text-accent">
                {journeyContent.headlineLines[2]}
              </span>
            </h2>

            <p className="max-w-[34ch] text-muted">
              {journeyContent.reflection}
            </p>
          </div>

          <div
            data-reveal-group
            className="divide-y divide-border border-y border-border lg:col-span-7"
          >
            {journeyContent.entries.map((entry) => (
              <article
                key={entry.index}
                data-reveal-item
                className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-12 sm:gap-6"
              >
                <div className="flex items-baseline justify-between gap-3 sm:col-span-4 sm:flex-col sm:justify-start sm:gap-1.5">
                  <span className="font-mono text-caption uppercase text-accent">
                    {entry.index} / {entry.kind}
                  </span>
                  {entry.period && (
                    <span className="font-mono text-caption text-muted">
                      {entry.period}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2 sm:col-span-8">
                  <h3 className="font-display text-card text-foreground">
                    {entry.title}
                  </h3>
                  <p className="font-mono text-caption uppercase text-muted">
                    {entry.organizationOrFocus}
                  </p>
                  <p className="pt-1 text-sm leading-relaxed text-muted">
                    {entry.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
