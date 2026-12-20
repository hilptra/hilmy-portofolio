async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer className="surface-dark border-t border-border">
      <div className="container-page py-12 sm:py-16">
        <div className="flex flex-col gap-6 pb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="flex items-center gap-2.5 font-display text-card text-foreground">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-accent"
              />
              Hilmy Putra
            </p>
            <p className="font-mono text-caption uppercase text-muted">
              Creative Technologist
            </p>
          </div>

          <p className="max-w-[34ch] text-sm text-muted sm:text-right">
            Creative Thinking × Thoughtful Design × Solid Engineering.
          </p>
        </div>

        <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
            <p className="font-mono text-caption text-muted">
              © <CopyrightYear /> Hilmy Putra
            </p>
            <span aria-hidden="true" className="hidden text-border sm:inline">
              /
            </span>
            <p className="font-mono text-caption text-muted">
              Designed &amp; built with intention.
            </p>
          </div>

          <a
            href="#home"
            className="inline-flex min-h-11 items-center gap-2 self-start font-mono text-caption uppercase text-muted transition-colors duration-200 hover:text-foreground sm:self-auto"
          >
            Back to Home
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
