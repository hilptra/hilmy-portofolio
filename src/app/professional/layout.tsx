import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ProInteractiveCursorLoader } from "@/components/professional/cursor/pro-interactive-cursor-loader";
import { ProChapterRail } from "@/components/professional/layout/pro-chapter-rail";
import { ProFooter } from "@/components/professional/layout/pro-footer";
import { ProNavbar } from "@/components/professional/layout/pro-navbar";
import { LocaleHydrator } from "@/components/shared/locale-hydrator";
import {
  PROFESSIONAL_METADATA,
  PROFESSIONAL_UI_DICTIONARY,
} from "@/data/professional/ui";
import "@/styles/professional.css";

const defaultMeta = PROFESSIONAL_UI_DICTIONARY.en.metadata;

export const metadata: Metadata = {
  title: defaultMeta.title,
  description: defaultMeta.description,
  openGraph: {
    title: defaultMeta.title,
    description: defaultMeta.description,
    type: "website",
    locale: "en_US",
    siteName: "Hilmy Putra",
  },
  twitter: {
    card: "summary",
    title: defaultMeta.title,
    description: defaultMeta.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#111318",
};

export default function ProfessionalLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="pro-shell min-h-full flex-1 flex flex-col bg-[var(--pro-bg)] text-[var(--pro-text)]">
      <LocaleHydrator
        routeMetadata={PROFESSIONAL_METADATA}
        themeColor="#111318"
      />
      <ProNavbar />
      <ProChapterRail />
      <ProInteractiveCursorLoader />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <ProFooter />
    </div>
  );
}
