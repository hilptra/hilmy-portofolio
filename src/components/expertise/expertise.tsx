import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { expertiseContent } from "@/data/expertise";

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

        {/* Horizontal editorial bands separated by hairline rules */}
        <div
          data-reveal-group
          className="divide-y divide-border border-y border-border"
        >
          {expertiseContent.categories.map((category) => (
            <article
              key={category.index}
              data-reveal-item
              className="grid grid-cols-1 gap-6 py-8 sm:py-10 lg:grid-cols-12 lg:gap-8 lg:py-12"
            >
              <div className="flex items-baseline gap-3 lg:col-span-2 lg:flex-col lg:gap-1.5">
                <span className="font-display text-card font-medium text-accent">
                  {category.index}
                </span>
                <span className="font-mono text-caption uppercase text-muted">
                  {category.cue}
                </span>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-4">
                <h3 className="font-display text-card text-foreground">
                  {category.title}
                </h3>
                <p className="max-w-[36ch] text-muted">{category.summary}</p>
              </div>

              <ul className="grid grid-cols-1 gap-x-6 gap-y-2 self-start sm:grid-cols-2 lg:col-span-6">
                {category.items.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-baseline justify-between gap-3 border-b border-border/60 py-2.5 text-sm"
                  >
                    <span className="flex items-center gap-2.5 font-medium text-foreground">
                      <span
                        aria-hidden="true"
                        className="h-px w-2.5 shrink-0 bg-accent/70"
                      />
                      {item.name}
                    </span>
                    <span className="font-mono text-caption text-muted shrink-0">
                      {item.context}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}
