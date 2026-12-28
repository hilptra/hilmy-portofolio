import type { Viewport } from "next";
import { Pixelify_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { AssistantCompanion } from "@/components/assistant/assistant-companion";
import { Footer } from "@/components/footer/footer";
import { GlobalVoxelClouds } from "@/components/layout/global-voxel-clouds";
import { FloatingIronMan } from "@/components/pixel-sprites/floating-iron-man";
import { RpgInteractiveCursorLoader } from "@/components/rpg/cursor/rpg-interactive-cursor-loader";
import { RpgExplorationProvider } from "@/components/rpg/rpg-exploration-provider";
import { RpgThemeScript } from "@/components/rpg/rpg-theme-script";
import { SiteHeader } from "@/components/site-header";
import "@/styles/rpg.css";

const pixelifySans = Pixelify_Sans({
  variable: "--font-pixelify",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#171B35",
};

export default function RpgLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${pixelifySans.variable} rpg-shell flex min-h-full flex-1 flex-col bg-deep-blue text-warm-cream pixel-grid-bg`}
    >
      <RpgThemeScript />
      <RpgExplorationProvider fontVariableClass={pixelifySans.variable}>
        <GlobalVoxelClouds />
        <SiteHeader />
        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>
        <Footer />
        <FloatingIronMan />
        <AssistantCompanion />
        <RpgInteractiveCursorLoader />
      </RpgExplorationProvider>
    </div>
  );
}
