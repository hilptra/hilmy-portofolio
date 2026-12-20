import { contactContent } from "@/data/contact";

export function Contact() {
  const hasChannels = contactContent.channels.length > 0;

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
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
            {contactContent.sectionIndex}
          </p>
          <p className="font-mono text-caption uppercase text-muted">
            {contactContent.eyebrow}
          </p>
        </div>

        {/* Closing editorial statement */}
        <div className="flex flex-col gap-8 lg:gap-10">
          <h2
            id="contact-title"
            className="max-w-[14ch] font-display text-[clamp(2.5rem,1.2rem+4.8vw,5.25rem)] leading-[0.98] tracking-[-0.03em] text-foreground"
          >
            {contactContent.headlineLines[0]}
            <br />
            {contactContent.headlineLines[1]}{" "}
            <span className="text-muted">
              {contactContent.headlineLines[2]}
            </span>
          </h2>

          <p className="max-w-[46ch] text-foreground/90 sm:text-lg sm:leading-relaxed">
            {contactContent.supportingCopy}
          </p>
        </div>

        {/* Open contact strip + return-to-top anchor */}
        <div className="flex flex-col gap-6 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          {hasChannels ? (
            <ul className="flex flex-wrap items-center gap-4">
              {contactContent.channels.map((channel) => (
                <li key={channel.label}>
                  <a
                    href={channel.href}
                    target={channel.external ? "_blank" : undefined}
                    rel={channel.external ? "noopener noreferrer" : undefined}
                    className="inline-flex min-h-12 items-center gap-3 rounded-button border border-border px-5 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-elevated"
                  >
                    <span className="font-mono text-caption uppercase text-muted">
                      {channel.label}
                    </span>
                    <span>{channel.value}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-mono text-caption text-muted">
              {contactContent.pendingNote}
            </p>
          )}

          <a
            href="#home"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-start rounded-button border border-border px-5 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-elevated sm:self-auto"
          >
            Back to Top
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </section>
  );
}
