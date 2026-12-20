import { journeyContent } from "@/data/journey";

export function Journey() {
  return (
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="surface-dark border-t border-border"
    >
      <div className="container-page section-space flex flex-col gap-12 lg:gap-16">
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

        {/* Asymmetric editorial layout: 5-col headline anchor + 7-col 2x2 chapters */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <h2 id="journey-title" className="font-display text-section">
              {journeyContent.headlineLines[0]}
              <br />
              {journeyContent.headlineLines[1]}
              <br />
              {journeyContent.headlineLines[2]}{" "}
              <span className="text-accent">
                {journeyContent.headlineLines[3]}
              </span>
            </h2>

            <p className="max-w-[34ch] text-muted">
              {journeyContent.reflection}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-7 lg:gap-x-10 lg:gap-y-12">
            {journeyContent.chapters.map((chapter) => (
              <article
                key={chapter.index}
                className="flex flex-col justify-between gap-6 border-t border-border pt-6"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-caption text-accent">
                      {chapter.index}
                    </span>
                    <span className="font-mono text-caption uppercase text-muted">
                      {chapter.category}
                    </span>
                  </div>

                  <h3 className="font-display text-card text-foreground">
                    {chapter.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-muted">
                    {chapter.narrative}
                  </p>
                </div>

                <p className="border-t border-border/50 pt-3 font-mono text-caption text-muted">
                  {chapter.context}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
