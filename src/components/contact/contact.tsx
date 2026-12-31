"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useState } from "react";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { useRpgTilt } from "@/components/rpg/motion/use-rpg-tilt";
import {
  DeferredStageSlot,
  StageSlotPlaceholder,
} from "@/components/rpg/deferred-stage-slot";
import { RealmLandmarkBadge } from "@/components/rpg/realm-landmark-badge";
import { RpgTextMaskReveal } from "@/components/rpg/typography/rpg-text-mask-reveal";
import { RpgBlurReveal } from "@/components/rpg/typography/rpg-blur-reveal";
import { getContactContent } from "@/data/i18n/content";
import { useTranslations } from "@/lib/i18n/use-translations";
import { CopyEmailButton } from "./copy-email-button";
import { PortalCta } from "./portal-cta";
import { PortalStage } from "./portal-stage";

const PORTAL_STAGE_SLOT_CLASS =
  "pointer-events-none absolute -top-14 inset-x-0 h-14 z-20";

const PortalGuardians = dynamic(
  () => import("./portal-guardians").then((mod) => mod.PortalGuardians),
  {
    ssr: false,
    loading: () => <StageSlotPlaceholder className={PORTAL_STAGE_SLOT_CLASS} />,
  },
);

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

function ContactChannelCard({
  href,
  ariaLabel,
  label,
  value,
  borderClass,
  labelColorClass,
  wrapperClassName = "",
  external,
  showArrow,
}: {
  href: string;
  ariaLabel: string;
  label: string;
  value: string;
  borderClass: string;
  labelColorClass: string;
  wrapperClassName?: string;
  external?: boolean;
  showArrow?: boolean;
}) {
  const linkRef = useRef<HTMLAnchorElement>(null);

  useRpgTilt(linkRef, {
    maxTilt: 7,
    perspective: 540,
    hoverScale: 1.02,
    smoothing: 0.22,
  });

  return (
    <div data-scrub-item className={`flex ${wrapperClassName}`}>
      <a
        ref={linkRef}
        href={href}
        data-pixel-frame
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        aria-label={ariaLabel}
        className={`w-full rounded-sm bg-deep-blue border-2 ${borderClass} hover:bg-surface-container-high rpg-tilt-card rpg-tilt-card-compact p-gutter-md flex flex-col gap-1 transition-colors duration-120`}
      >
        <span aria-hidden="true" className="rpg-tilt-highlight" />
        <span className={`font-label text-label-sm ${labelColorClass}`}>
          {label}
        </span>
        <span className="font-body text-body-sm text-warm-cream wrap-break-word">
          {value}
          {showArrow ? " ↗" : ""}
        </span>
      </a>
    </div>
  );
}

function ExtraChannelBadge({
  href,
  external,
  ariaLabel,
  label,
  value,
}: {
  href: string;
  external?: boolean;
  ariaLabel: string;
  label: string;
  value: string;
}) {
  const badgeRef = useRef<HTMLAnchorElement>(null);

  useRpgTilt(badgeRef, {
    maxTilt: 7.5,
    perspective: 480,
    hoverScale: 1.02,
    smoothing: 0.22,
  });

  return (
    <a
      ref={badgeRef}
      href={href}
      data-pixel-frame
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      aria-label={ariaLabel}
      className="inline-flex min-h-12 lg:min-h-11 items-center gap-1.5 px-3 py-2 rounded-sm bg-deep-blue border border-candy-pink/70 hover:border-candy-pink rpg-tilt-card rpg-tilt-card-compact font-label text-label-sm text-candy-pink transition-colors duration-120"
    >
      <span aria-hidden="true" className="rpg-tilt-highlight z-0!" />
      <span className="relative z-1">
        {label}: {value}
      </span>
      <span aria-hidden="true" className="relative z-1">
        ↗
      </span>
    </a>
  );
}

export function Contact() {
  const { locale, t } = useTranslations();
  const [portalCharged, setPortalCharged] = useState(false);
  const contactContent = getContactContent(locale);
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
      <ScrollReveal className="relative">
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
          data-env-scrub
          className="pixel-env-bg"
        />
        <div className="absolute inset-0 env-scrim-contact" />
        <div className="absolute inset-0">
          <span className="absolute top-12 left-[12%] w-1.5 h-1.5 bg-turquoise/80" />
          <span className="absolute top-24 right-[16%] w-2 h-2 bg-lavender/80" />
          <span className="absolute bottom-16 left-[24%] w-1.5 h-1.5 bg-pixel-yellow/80" />
        </div>
        <div className="absolute inset-0">
          <div className="hidden md:block absolute top-16 left-8 w-3 h-5 bg-turquoise/75 border border-warm-cream/40" />
          <div className="hidden md:block absolute bottom-20 right-10 w-3 h-5 bg-lavender/75 border border-warm-cream/40" />
        </div>
      </div>

      <div className="relative z-10 container-page section-space">
        <div
          data-scrub="scale"
          data-scrub-end="top 58%"
          className="relative island-base"
        >
          <DeferredStageSlot placeholderClassName={PORTAL_STAGE_SLOT_CLASS}>
            <PortalGuardians />
          </DeferredStageSlot>
          <div className="rounded bg-dark-teal border-2 border-turquoise rpg-shadow-lg overflow-hidden grid grid-cols-12 items-stretch">
            {/* Pixel Warp Portal Stage (5 cols) */}
            <PortalStage charged={portalCharged} />

            {/* Contact Info & Action Cards (7 cols) */}
            <div className="col-span-12 lg:col-span-7 p-6 sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <RealmLandmarkBadge sectionId="contact" accent="turquoise" />
                </div>
                <h2
                  id="contact-title"
                  className="font-display text-display-lg text-warm-cream"
                >
                  <RpgTextMaskReveal>{t.contact.sectionTitle}</RpgTextMaskReveal>
                </h2>
                <p className="font-body text-body-lg text-on-surface-variant">
                  <RpgBlurReveal>{contactContent.supportingCopy}</RpgBlurReveal>
                </p>
              </div>

              <div
                data-scrub-group
                data-scrub-preset="portal-channels"
                data-scrub-end="top 58%"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md"
              >
                <ContactChannelCard
                  href={contactContent.primaryEmail.href}
                  ariaLabel={t.contact.sendEmailAria(
                    contactContent.primaryEmail.value,
                  )}
                  label={t.contact.emailLabel}
                  value={contactContent.primaryEmail.value}
                  borderClass="border-pixel-yellow"
                  labelColorClass="text-pixel-yellow"
                  wrapperClassName="sm:col-span-2 lg:col-span-1"
                />

                {mainChannels.map((channel) => {
                  const theme = channelThemes[channel.label] ?? {
                    border: "border-turquoise",
                    iconColor: "text-turquoise",
                  };
                  return (
                    <ContactChannelCard
                      key={channel.label}
                      href={channel.href}
                      external={channel.external}
                      ariaLabel={t.contact.channelAria(
                        channel.label,
                        channel.value,
                        channel.external,
                      )}
                      label={channel.label}
                      value={channel.value}
                      borderClass={theme.border}
                      labelColorClass={`${theme.iconColor} uppercase`}
                      showArrow
                    />
                  );
                })}
              </div>

              <div className="pt-gutter-sm flex flex-wrap items-center gap-gutter-md">
                <PortalCta
                  href={contactContent.primaryEmail.href}
                  onChargeChange={setPortalCharged}
                />

                <CopyEmailButton email={contactContent.primaryEmail.value} />

                {extraChannels.map((channel) => (
                  <ExtraChannelBadge
                    key={channel.label}
                    href={channel.href}
                    external={channel.external}
                    ariaLabel={t.contact.channelAria(
                      channel.label,
                      channel.value,
                      channel.external,
                    )}
                    label={channel.label}
                    value={channel.value}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      </ScrollReveal>

      {/* Grounded Portal Bedrock Threshold into Footer */}
      <div className="pointer-events-none relative z-10 w-full" aria-hidden="true">
        <div className="h-3 w-full pixel-cobble-path border-t-2 border-midnight-navy" />
        <div className="h-4 w-full bg-midnight-navy flex items-start justify-between px-6 sm:px-16">
          <span className="w-3 h-2.5 bg-turquoise/75 border border-midnight-navy -mt-1.5" />
          <span className="w-3 h-2.5 bg-lavender/75 border border-midnight-navy -mt-1.5" />
          <span className="w-3 h-2.5 bg-pixel-yellow/75 border border-midnight-navy -mt-1.5" />
        </div>
      </div>
    </section>
  );
}
