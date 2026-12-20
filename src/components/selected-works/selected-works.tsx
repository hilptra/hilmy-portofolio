import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { selectedWorksContent } from "@/data/projects";

export function SelectedWorks() {
  const [featured, ...secondaryProjects] = selectedWorksContent.projects;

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

        {/* Lead featured project editorial spread */}
        {featured && (
          <article
            data-reveal
            className="grid grid-cols-1 gap-10 border-t border-border pt-10 sm:pt-12 lg:grid-cols-12 lg:gap-12 lg:pt-14"
          >
            <div className="flex flex-col justify-between gap-8 lg:col-span-7">
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-caption uppercase text-muted">
                  <span>
                    {featured.index} / {featured.scope}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-[clamp(2rem,1.4rem+2.5vw,3.5rem)] leading-[1.02] tracking-tight text-foreground">
                    {featured.title}
                  </h3>
                  <p className="font-display text-card font-normal text-muted">
                    {featured.subtitle}
                  </p>
                </div>

                <p className="max-w-[48ch] text-foreground/90 sm:text-lg sm:leading-relaxed">
                  {featured.summary}
                </p>
              </div>

              <ul className="grid grid-cols-1 gap-x-6 gap-y-2 border-t border-border pt-6 sm:grid-cols-2">
                {featured.highlights.map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 py-1.5 text-sm text-foreground/90"
                  >
                    <span className="font-mono text-caption text-muted">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Typographic specification plate (fallback while screenshots are unavailable) */}
            <div className="flex flex-col justify-between gap-8 border border-border bg-elevated p-6 sm:p-8 lg:col-span-5">
              <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
                <span className="font-mono text-caption uppercase text-muted">
                  Stack &amp; Environment
                </span>
                <span className="flex items-center gap-2 font-mono text-caption uppercase text-muted">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-accent"
                  />
                  Case {featured.index}
                </span>
              </div>

              <ul className="flex flex-wrap gap-2">
                {featured.stack.map((tech) => (
                  <li
                    key={tech}
                    className="border border-border bg-background px-3 py-1.5 font-mono text-caption text-foreground"
                  >
                    {tech}
                  </li>
                ))}
              </ul>

              {featured.statusNote && (
                <p className="border-t border-border pt-4 font-mono text-caption text-muted">
                  {featured.statusNote}
                </p>
              )}
            </div>
          </article>
        )}

        {/* Secondary projects editorial row */}
        <div
          data-reveal-group
          className="grid grid-cols-1 gap-8 border-y border-border py-10 md:grid-cols-3 md:gap-8 lg:py-12"
        >
          {secondaryProjects.map((project) => (
            <article
              key={project.index}
              data-reveal-item
              className="flex flex-col justify-between gap-6 border-t border-border pt-6 md:border-t-0 md:pt-0"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3 font-mono text-caption uppercase text-muted">
                  <span>{project.index}</span>
                  <span>{project.scope}</span>
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-card text-foreground">
                    {project.title}
                  </h3>
                  <p className="text-sm font-medium text-muted">
                    {project.subtitle}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-foreground/90">
                  {project.summary}
                </p>

                <ul className="flex flex-wrap gap-1.5 pt-1">
                  {project.stack.map((tech) => (
                    <li
                      key={tech}
                      className="border border-border px-2.5 py-1 font-mono text-caption text-muted"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>

              {project.links.length > 0 && (
                <div className="flex flex-wrap gap-3 border-t border-border pt-4">
                  {project.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${link.label} — ${project.title} (opens in a new tab)`}
                      className="inline-flex min-h-11 items-center gap-2 font-mono text-caption uppercase text-foreground underline decoration-border underline-offset-4 transition-colors duration-200 hover:decoration-foreground"
                    >
                      {link.label}
                      <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}
