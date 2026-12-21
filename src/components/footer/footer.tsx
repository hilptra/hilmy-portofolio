import { contactContent } from "@/data/contact";

const footerLinks = [
  { id: "about", label: "About" },
  { id: "expertise", label: "Stack" },
  { id: "work", label: "Projects" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
] as const;

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer className="bg-midnight-navy border-t border-outline-variant/40">
      <div className="container-page py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-display text-display-md text-warm-cream">
              Hilmy Putra
            </span>
            <p className="font-body text-body-sm text-on-surface-variant">
              Full-Stack Developer · Built with Next.js, Three.js &amp; GSAP · ©{" "}
              <CopyrightYear /> Hilmy Putra
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <nav
              aria-label="Footer sections"
              className="flex flex-wrap items-center gap-gutter-md"
            >
              {footerLinks.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="inline-flex min-h-11 items-center font-label text-label-md text-on-surface-variant hover:text-warm-cream transition-colors duration-120"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <a
              href="#home"
              className="inline-flex min-h-11 items-center gap-1.5 px-3 py-1.5 rounded-sm bg-dark-teal border-2 border-pixel-yellow hover:bg-pixel-yellow hover:text-midnight-navy font-label text-label-md text-pixel-yellow transition-colors duration-120"
            >
              <span aria-hidden="true">↑</span>
              Back to Top
            </a>
          </div>
        </div>

        <div className="pt-gutter-md border-t border-outline-variant/40 flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-sm text-on-surface-variant">
            VERIFIED CHANNELS
          </span>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <a
              href={contactContent.primaryEmail.href}
              aria-label={`Email ${contactContent.primaryEmail.value}`}
              className="inline-flex min-h-10 items-center font-label text-label-sm text-pixel-yellow hover:text-warm-cream transition-colors duration-120"
            >
              Email
            </a>
            {contactContent.channels.map((channel) => (
              <a
                key={channel.label}
                href={channel.href}
                target={channel.external ? "_blank" : undefined}
                rel={channel.external ? "noopener noreferrer" : undefined}
                aria-label={`${channel.label} (opens in a new tab)`}
                className="inline-flex min-h-10 items-center font-label text-label-sm text-on-surface-variant hover:text-turquoise transition-colors duration-120"
              >
                {channel.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
