import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { aboutContent } from "@/data/about";

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="surface-light border-t border-border"
    >
      <ScrollReveal className="container-page section-space flex flex-col gap-12 lg:gap-16">
        {/* Top editorial rule: section index & role label */}
        <div
          data-reveal
          className="flex items-center justify-between gap-4 border-b border-border pb-4"
        >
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
          {/* Left column: verified academic & role metadata */}
          <aside
            data-reveal
            className="order-2 flex flex-col justify-between gap-8 border-t border-border pt-6 lg:order-1 lg:col-span-4 lg:border-t-0 lg:pt-2"
          >
            <dl className="flex flex-col divide-y divide-border">
              <div className="flex flex-col gap-1 pb-4">
                <dt className="font-mono text-caption uppercase text-muted">
                  {aboutContent.sidebar.roleLabel}
                </dt>
                <dd className="font-display text-lg font-medium text-foreground">
                  {aboutContent.sidebar.roleValue}
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-4">
                <dt className="font-mono text-caption uppercase text-muted">
                  {aboutContent.sidebar.educationLabel}
                </dt>
                <dd className="text-sm font-medium text-foreground">
                  {aboutContent.sidebar.educationValue}
                </dd>
              </div>
              <div className="flex flex-col gap-1 pt-4">
                <dt className="font-mono text-caption uppercase text-muted">
                  {aboutContent.sidebar.explorationLabel}
                </dt>
                <dd className="text-sm font-medium text-foreground">
                  {aboutContent.sidebar.explorationValue}
                </dd>
              </div>
            </dl>

            <div
              aria-hidden="true"
              className="hidden items-center gap-3 font-mono text-caption uppercase text-muted lg:flex"
            >
              <span className="h-px w-8 bg-border" />
              Profile &amp; Philosophy
            </div>
          </aside>

          {/* Right column: expressive headline, personal intro, and engineering principles */}
          <div className="order-1 flex flex-col gap-8 lg:order-2 lg:col-span-8 lg:gap-10">
            <h2
              id="about-title"
              data-reveal
              className="font-display text-section"
            >
              {aboutContent.headlineLines[0]}
              <br />
              {aboutContent.headlineLines[1]}
              <br />
              <span className="text-muted">
                {aboutContent.headlineLines[2]}
              </span>
            </h2>

            <div
              data-reveal
              className="flex max-w-[54ch] flex-col gap-4 text-foreground/90 sm:text-lg sm:leading-relaxed"
            >
              {aboutContent.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div
              data-reveal-group
              className="grid grid-cols-1 gap-8 border-t border-border pt-8 md:grid-cols-3 md:gap-6"
            >
              {aboutContent.principles.map((principle) => (
                <article
                  key={principle.index}
                  data-reveal-item
                  className="flex flex-col gap-2.5 md:gap-3"
                >
                  <span className="font-mono text-caption text-muted">
                    {principle.index}
                  </span>
                  <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                    {principle.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">
                    {principle.summary}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
