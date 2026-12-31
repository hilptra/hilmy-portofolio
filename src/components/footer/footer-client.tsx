"use client";

import type { ReactNode } from "react";
import { contactContent } from "@/data/contact";
import { navItems } from "@/data/navigation";
import { useTranslations } from "@/lib/i18n/use-translations";
import { RpgScrambleText } from "@/components/rpg/typography/rpg-scramble-text";
import { RpgBlurReveal } from "@/components/rpg/typography/rpg-blur-reveal";

interface FooterClientProps {
  year: ReactNode;
}

export function FooterClient({ year }: FooterClientProps) {
  const { t } = useTranslations();

  const footerLinks = navItems.map((item) => ({
    id: item.id,
    label: t.header.navLabels[item.id],
  }));

  return (
    <footer className="relative z-10 bg-midnight-navy border-t-2 border-turquoise/35">
      <div className="container-page py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-gutter-lg">
          <div className="min-w-0 flex flex-col gap-gutter-xs">
            <span className="font-display text-display-md text-warm-cream">
              Hilmy Putra
            </span>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              <RpgBlurReveal>
                {t.footer.identityLine} · © {year} Hilmy Putra
              </RpgBlurReveal>
            </p>
          </div>

          <nav
            aria-label={t.footer.navAria}
            className="flex w-full lg:w-auto lg:shrink-0 max-w-full flex-nowrap items-center gap-3 xl:gap-gutter-md overflow-x-auto lg:overflow-visible scrollbar-none [&::-webkit-scrollbar]:hidden"
          >
            {footerLinks.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="inline-flex shrink-0 whitespace-nowrap min-h-11 min-w-11 items-center justify-center rounded-xs px-2 font-sans text-body-sm font-semibold text-on-surface-variant hover:text-pixel-yellow transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="pt-gutter-md border-t border-outline-variant/40 flex flex-wrap items-center justify-between gap-gutter-sm">
          <RpgScrambleText
            id="rpg-footer-channels"
            text={t.footer.verifiedChannels}
            className="font-label text-label-sm text-turquoise"
          />
          <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-1">
            <a
              href={contactContent.primaryEmail.href}
              aria-label={t.footer.emailAria(contactContent.primaryEmail.value)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xs px-2 font-sans text-body-sm font-semibold text-pixel-yellow hover:text-warm-cream transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
            >
              {t.footer.emailLabel}
            </a>
            {contactContent.channels.map((channel) => (
              <a
                key={channel.label}
                href={channel.href}
                target={channel.external ? "_blank" : undefined}
                rel={channel.external ? "noopener noreferrer" : undefined}
                aria-label={t.footer.channelAria(channel.label)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xs px-2 font-sans text-body-sm font-semibold text-on-surface-variant hover:text-turquoise transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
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
