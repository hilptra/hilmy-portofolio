import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { contactContent } from "@/data/contact";
import { CopyEmailButton } from "./copy-email-button";

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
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
            {contactContent.sectionIndex}
          </p>
          <p className="font-mono text-caption uppercase text-muted">
            {contactContent.eyebrow}
          </p>
        </div>

        {/* Closing editorial statement & primary email actions */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div data-reveal className="flex flex-col gap-6 lg:col-span-7">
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

            <p className="max-w-[44ch] text-foreground/90 sm:text-lg sm:leading-relaxed">
              {contactContent.supportingCopy}
            </p>

            <div className="flex flex-col items-start gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={contactContent.primaryEmail.href}
                aria-label={`Send email to ${contactContent.primaryEmail.value}`}
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-button bg-foreground px-6 font-medium text-background transition-colors duration-200 hover:bg-foreground/85"
              >
                <span className="break-all sm:break-normal">
                  {contactContent.primaryEmail.value}
                </span>
                <span aria-hidden="true">↗</span>
              </a>

              <CopyEmailButton email={contactContent.primaryEmail.value} />
            </div>
          </div>

          {/* Verified social & developer profiles */}
          <div className="lg:col-span-5">
            <ul
              data-reveal-group
              className="divide-y divide-border border-y border-border"
            >
              {contactContent.channels.map((channel) => (
                <li key={channel.label} data-reveal-item>
                  <a
                    href={channel.href}
                    target={channel.external ? "_blank" : undefined}
                    rel={channel.external ? "noopener noreferrer" : undefined}
                    aria-label={`${channel.label}: ${channel.value}${
                      channel.external ? " (opens in a new tab)" : ""
                    }`}
                    className="flex min-h-14 items-center justify-between gap-4 py-3 text-foreground underline-offset-4 transition-colors duration-200 hover:text-muted hover:underline"
                  >
                    <span className="font-mono text-caption uppercase text-muted">
                      {channel.label}
                    </span>
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {channel.value}
                      <span aria-hidden="true">↗</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
