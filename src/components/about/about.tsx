import { aboutContent } from "@/data/about";

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="surface-light border-t border-border"
    >
      <div className="container-page section-space flex flex-col gap-12 lg:gap-16">
        {/* Top editorial rule: section index & role label */}
        <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
          <p className="flex items-center gap-3 font-mono text-caption uppercase text-muted">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent"
            />
            {aboutContent.sectionIndex}
          </p>
          <p className="font-mono text-caption uppercase text-muted">
            {aboutContent.eyebrow}
          </p>
        </div>

        {/* Asymmetric editorial grid */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: restrained metadata & positioning formula */}
          <aside className="order-2 flex flex-col justify-between gap-6 border-t border-border pt-6 lg:order-1 lg:col-span-4 lg:border-t-0 lg:pt-2">
            <div className="flex flex-col gap-3">
              <span className="font-mono text-caption uppercase text-muted">
                {aboutContent.positioningLabel}
              </span>
              <p className="max-w-[26ch] font-display text-lg font-medium leading-snug text-foreground">
                {aboutContent.positioningFormula}
              </p>
            </div>

            <div
              aria-hidden="true"
              className="hidden items-center gap-3 font-mono text-caption uppercase text-muted lg:flex"
            >
              <span className="h-px w-8 bg-border" />
              Editorial Profile
            </div>
          </aside>

          {/* Right column: expressive headline, intro, and 3-pillar hairline strip */}
          <div className="order-1 flex flex-col gap-8 lg:order-2 lg:col-span-8 lg:gap-12">
            <h2 id="about-title" className="font-display text-section">
              {aboutContent.headlineLines[0]}
              <br />
              {aboutContent.headlineLines[1]}
              <br />
              <span className="text-muted">
                {aboutContent.headlineLines[2]}
              </span>
            </h2>

            <p className="max-w-[46ch] text-foreground/90 sm:text-lg sm:leading-relaxed">
              {aboutContent.introduction}
            </p>

            <div className="grid grid-cols-1 gap-8 border-t border-border pt-8 md:grid-cols-3 md:gap-6">
              {aboutContent.pillars.map((pillar) => (
                <article
                  key={pillar.index}
                  className="flex flex-col gap-2.5 md:gap-3"
                >
                  <span className="font-mono text-caption text-muted">
                    {pillar.index}
                  </span>
                  <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">
                    {pillar.summary}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
