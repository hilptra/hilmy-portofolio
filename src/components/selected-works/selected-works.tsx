import { selectedWorksContent } from "@/data/projects";

export function SelectedWorks() {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="surface-light border-t border-border"
    >
      <div className="container-page section-space flex flex-col gap-12 lg:gap-16">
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
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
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

        {/* Featured project editorial spread */}
        {selectedWorksContent.projects.map((project) => (
          <article
            key={project.index}
            className="grid grid-cols-1 gap-10 border-y border-border py-10 sm:py-12 lg:grid-cols-12 lg:gap-12 lg:py-16"
          >
            {/* Left column: editorial narrative & core capabilities */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-7">
              <div className="flex flex-col gap-5">
                <p className="font-mono text-caption uppercase text-muted">
                  {project.index} / {project.category}
                </p>

                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-[clamp(2rem,1.4rem+2.5vw,3.5rem)] leading-[1.02] tracking-tight text-foreground">
                    {project.title}
                  </h3>
                  <p className="font-display text-card font-normal text-muted">
                    {project.subtitle}
                  </p>
                </div>

                <p className="max-w-[48ch] text-foreground/90 sm:text-lg sm:leading-relaxed">
                  {project.summary}
                </p>
              </div>

              <ul className="grid grid-cols-1 gap-x-6 gap-y-2 border-t border-border pt-6 sm:grid-cols-2">
                {project.capabilities.map((item, idx) => (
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

            {/* Right column: Swiss technical specification sheet */}
            <div className="flex flex-col justify-between gap-8 border border-border bg-elevated p-6 sm:p-8 lg:col-span-5">
              <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
                <span className="font-mono text-caption uppercase text-muted">
                  Technical Spec
                </span>
                <span className="flex items-center gap-2 font-mono text-caption uppercase text-muted">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-accent"
                  />
                  Case {project.index}
                </span>
              </div>

              <dl className="flex flex-col divide-y divide-border">
                {project.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                  >
                    <dt className="font-mono text-caption uppercase text-muted shrink-0">
                      {spec.label}
                    </dt>
                    <dd className="text-sm font-medium text-foreground sm:text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="border-t border-border pt-4 font-mono text-caption text-muted">
                {project.assetNote}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
