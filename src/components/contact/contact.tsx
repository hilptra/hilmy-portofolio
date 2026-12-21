import Image from "next/image";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { contactContent } from "@/data/contact";
import { CopyEmailButton } from "./copy-email-button";
import { PortalGuardians } from "./portal-guardians";

const channelThemes: Record<string, { border: string; iconColor: string }> = {
  LinkedIn: {
    border: "border-sky-blue",
    iconColor: "text-sky-blue",
  },
  GitHub: {
    border: "border-meadow-green",
    iconColor: "text-meadow-green",
  },
  Instagram: {
    border: "border-candy-pink",
    iconColor: "text-candy-pink",
  },
};

export function Contact() {
  const mainChannels = contactContent.channels.filter(
    (channel) => channel.label === "LinkedIn" || channel.label === "GitHub",
  );
  const extraChannels = contactContent.channels.filter(
    (channel) => channel.label !== "LinkedIn" && channel.label !== "GitHub",
  );

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative overflow-hidden bg-midnight-navy"
    >
      {/* Integrated Portal Sanctuary Pixel-Art Backdrop, Stars & Floating Rune Crystals */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <Image
          src="/images/contact-portal-bg.png"
          alt=""
          fill
          unoptimized
          sizes="100vw"
          className="pixel-env-bg"
        />
        <div className="absolute inset-0 env-scrim-contact" />
        <div className="absolute inset-0">
          <span className="absolute top-12 left-[12%] w-1.5 h-1.5 bg-turquoise/80 animate-star-twinkle" />
          <span className="absolute top-24 right-[16%] w-2 h-2 bg-lavender/80 animate-star-twinkle" />
          <span className="absolute bottom-16 left-[24%] w-1.5 h-1.5 bg-pixel-yellow/80 animate-star-twinkle" />
        </div>
        <div className="absolute inset-0">
          <div className="hidden md:block absolute top-16 left-8 w-3 h-5 bg-turquoise/75 border border-warm-cream/40 animate-particle-bob" />
          <div className="hidden md:block absolute bottom-20 right-10 w-3 h-5 bg-lavender/75 border border-warm-cream/40 animate-particle-bob" />
        </div>
      </div>

      <ScrollReveal className="relative z-10 container-page section-space">
        <div data-reveal className="island-base">
          <div className="rounded bg-dark-teal border-2 border-turquoise rpg-shadow-lg overflow-hidden grid grid-cols-12 items-stretch">
            {/* CSS Warp Portal Stage (5 cols) */}
            <div className="relative col-span-12 lg:col-span-5 bg-midnight-navy pixel-grid-bg border-b-2 lg:border-b-0 lg:border-r-2 border-turquoise/50 overflow-hidden min-h-[240px] sm:min-h-[280px] flex items-center justify-center p-gutter-xl">
              <div
                aria-hidden="true"
                className="relative flex items-center justify-center w-48 h-48"
              >
                <div className="w-40 h-40 rounded-full border-2 border-dashed border-turquoise/60 animate-portal-spin" />
                <div className="absolute w-28 h-28 rounded-full border-2 border-candy-pink/60 animate-portal-pulse" />
                <div className="w-12 h-12 rounded-sm bg-dark-teal border-2 border-pixel-yellow rpg-shadow flex items-center justify-center">
                  <span className="w-4 h-4 bg-turquoise" />
                </div>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-4 w-2.5 h-2.5 rounded-xs bg-meadow-green animate-particle-bob"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-5 right-5 w-2.5 h-2.5 rounded-xs bg-pixel-yellow animate-particle-bob"
              />

              <PortalGuardians />
            </div>

            {/* Contact Info & Action Cards (7 cols) */}
            <div className="col-span-12 lg:col-span-7 p-6 sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-turquoise">
                  {"// FINAL DESTINATION"}
                </span>
                <h2
                  id="contact-title"
                  className="font-display text-display-lg text-warm-cream"
                >
                  Have a project in mind?
                </h2>
                <p className="font-body text-body-lg text-on-surface-variant">
                  {contactContent.supportingCopy}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                <a
                  href={contactContent.primaryEmail.href}
                  aria-label={`Send email to ${contactContent.primaryEmail.value}`}
                  className="rounded-sm bg-deep-blue border-2 border-pixel-yellow hover:bg-surface-container-high p-gutter-md flex flex-col gap-1 transition-colors duration-120"
                >
                  <span className="font-label text-label-sm text-pixel-yellow">
                    EMAIL
                  </span>
                  <span className="font-body text-body-sm text-warm-cream break-all">
                    {contactContent.primaryEmail.value}
                  </span>
                </a>

                {mainChannels.map((channel) => {
                  const theme = channelThemes[channel.label] ?? {
                    border: "border-turquoise",
                    iconColor: "text-turquoise",
                  };
                  return (
                    <a
                      key={channel.label}
                      href={channel.href}
                      target={channel.external ? "_blank" : undefined}
                      rel={channel.external ? "noopener noreferrer" : undefined}
                      aria-label={`${channel.label}: ${channel.value}${
                        channel.external ? " (opens in a new tab)" : ""
                      }`}
                      className={`rounded-sm bg-deep-blue border-2 ${theme.border} hover:bg-surface-container-high p-gutter-md flex flex-col gap-1 transition-colors duration-120`}
                    >
                      <span
                        className={`font-label text-label-sm ${theme.iconColor} uppercase`}
                      >
                        {channel.label}
                      </span>
                      <span className="font-body text-body-sm text-warm-cream">
                        {channel.value} ↗
                      </span>
                    </a>
                  );
                })}
              </div>

              <div className="pt-gutter-sm flex flex-wrap items-center gap-gutter-md">
                <a
                  href={contactContent.primaryEmail.href}
                  className="inline-flex min-h-12 items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-sm bg-turquoise text-midnight-navy border-2 border-warm-cream rpg-shadow rpg-btn-press hover:bg-pixel-yellow transition-colors duration-120"
                >
                  <span className="font-label text-label-lg font-semibold">
                    Start a Conversation
                  </span>
                  <span aria-hidden="true">↗</span>
                </a>

                <CopyEmailButton email={contactContent.primaryEmail.value} />

                {extraChannels.map((channel) => (
                  <a
                    key={channel.label}
                    href={channel.href}
                    target={channel.external ? "_blank" : undefined}
                    rel={channel.external ? "noopener noreferrer" : undefined}
                    aria-label={`${channel.label}: ${channel.value} (opens in a new tab)`}
                    className="inline-flex min-h-11 items-center gap-1.5 px-3 py-2 rounded-sm bg-deep-blue border border-candy-pink/70 hover:border-candy-pink font-label text-label-sm text-candy-pink transition-colors duration-120"
                  >
                    <span>
                      {channel.label}: {channel.value}
                    </span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
