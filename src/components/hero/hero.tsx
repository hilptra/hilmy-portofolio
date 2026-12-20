import { HeroEntrance } from "./hero-entrance";
import { HeroVisual } from "./hero-visual";

const ctaBase =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-button px-6 font-medium transition-colors duration-200";

export function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="home-title"
      className="surface-dark relative overflow-clip"
    >
      {/*
        At least one viewport tall; grows with its content on short screens, so
        nothing is clipped. Top padding clears the fixed navigation.
      */}
      <div className="container-page relative flex min-h-svh flex-col justify-center pt-24 pb-14 sm:pt-28 sm:pb-16">
        {/*
          On mobile (<640px), `contents` on the text wrapper lets the
          headline/copy, sculpture, and CTAs sit in a single vertical stack
          (`order-1`, `order-2`, `order-3`). From `sm` (640px tablet) up, the
          wrapper becomes a flex column again and the visual switches to the
          right-hand absolute column.
        */}
        <div className="flex flex-col gap-6 sm:block">
          <HeroEntrance className="contents sm:relative sm:z-10 sm:flex sm:max-w-[23rem] sm:flex-col sm:gap-6 md:max-w-120 lg:max-w-184 lg:gap-8">
            <div className="order-1 flex flex-col gap-4 sm:order-none sm:gap-6 lg:gap-8">
              <div data-hero-eyebrow className="flex flex-col gap-2">
                <span
                  aria-hidden="true"
                  className="font-mono text-caption uppercase text-muted"
                >
                  01 / Cover
                </span>
                <p className="flex items-center gap-3 font-mono text-caption uppercase text-highlight">
                  <span
                    aria-hidden="true"
                    className="h-px w-8 shrink-0 bg-accent"
                  />
                  Hilmy Putra — Full-Stack Developer
                </p>
              </div>

              <h1 id="home-title" className="font-display text-hero">
                <span data-hero-line className="block">
                  Building
                </span>
                <span data-hero-line className="block">
                  Thoughtful
                </span>
                <span data-hero-line className="block text-muted">
                  Software.
                </span>
              </h1>

              <p
                data-hero-body
                className="max-w-[38ch] text-muted sm:max-w-[42ch]"
              >
                Information Systems student and Full-Stack Developer crafting
                maintainable web applications, structured architectures, and
                interactive digital experiences.
              </p>
            </div>

            <div
              data-hero-cta
              className="order-3 flex flex-col gap-3 sm:order-none sm:flex-row sm:gap-4"
            >
              <a
                href="#work"
                className={`${ctaBase} bg-accent text-ink hover:bg-foreground`}
              >
                Explore Projects
                <span aria-hidden="true">→</span>
              </a>
              <a
                href="#contact"
                className={`${ctaBase} border border-border text-foreground hover:bg-elevated`}
              >
                Get in Touch
              </a>
            </div>
          </HeroEntrance>

          <HeroVisual className="relative order-2 h-[min(36svh,16rem)] w-full sm:absolute sm:inset-y-0 sm:right-0 sm:order-none sm:h-auto sm:w-[46%] md:w-[50%] lg:right-[calc(-1*var(--gutter))] lg:w-[60%]" />
        </div>

        {/* Quiet editorial index cue that the page continues; sits inside the bottom padding. */}
        <p
          aria-hidden="true"
          className="absolute bottom-4 left-[var(--gutter)] flex items-center gap-3 font-mono text-caption uppercase text-muted lg:hidden"
        >
          <span className="h-px w-8 bg-border" />
          Scroll
        </p>
      </div>
    </section>
  );
}
