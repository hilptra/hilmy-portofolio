import { contactContent } from "@/data/contact";

const footerLinks = [
  { id: "work", label: "Projects" },
  { id: "expertise", label: "Stack" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
] as const;

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer className="surface-dark border-t border-border">
      <div className="container-page py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-8 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-2 lg:col-span-5">
            <p className="flex items-center gap-2.5 font-display text-card text-foreground">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-accent"
              />
              Hilmy Putra
            </p>
            <p className="font-mono text-caption uppercase text-muted">
              Full-Stack Developer
            </p>
          </div>

          <nav
            aria-label="Footer sections"
            className="flex flex-wrap gap-x-5 gap-y-2 lg:col-span-4"
          >
            {footerLinks.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="inline-flex min-h-11 items-center font-mono text-caption uppercase text-muted transition-colors duration-200 hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-wrap gap-x-5 gap-y-2 lg:col-span-3 lg:justify-end">
            <a
              href={contactContent.primaryEmail.href}
              aria-label={`Email ${contactContent.primaryEmail.value}`}
              className="inline-flex min-h-11 items-center font-mono text-caption uppercase text-muted transition-colors duration-200 hover:text-accent"
            >
              Email
            </a>
            {contactContent.channels.map((channel) => (
              <a
                key={channel.label}
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${channel.label} (opens in a new tab)`}
                className="inline-flex min-h-11 items-center font-mono text-caption uppercase text-muted transition-colors duration-200 hover:text-accent"
              >
                {channel.label}
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-caption text-muted">
            © <CopyrightYear /> Hilmy Putra — Built with Next.js, Three.js &amp;
            GSAP.
          </p>

          <a
            href="#home"
            className="inline-flex min-h-11 items-center gap-2 self-start font-mono text-caption uppercase text-muted transition-colors duration-200 hover:text-foreground sm:self-auto"
          >
            Back to Top
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
