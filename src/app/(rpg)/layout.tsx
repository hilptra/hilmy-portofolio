import type { Viewport } from "next";
import type { ReactNode } from "react";
import { AssistantCompanion } from "@/components/assistant/assistant-companion";
import { Footer } from "@/components/footer/footer";
import { GlobalVoxelClouds } from "@/components/layout/global-voxel-clouds";
import { FloatingIronMan } from "@/components/pixel-sprites/floating-iron-man";
import { RpgExplorationProvider } from "@/components/rpg/rpg-exploration-provider";
import { SiteHeader } from "@/components/site-header";
import "@/styles/rpg.css";

export const viewport: Viewport = {
  themeColor: "#171B35",
};

export default function RpgLayout({ children }: { children: ReactNode }) {
  return (
    <div className="rpg-shell flex min-h-full flex-1 flex-col bg-deep-blue text-warm-cream pixel-grid-bg">
      <script
        dangerouslySetInnerHTML={{
          __html:
            'try{if(localStorage.getItem("hilmy_portfolio_theme_v1")==="pink"){document.documentElement.dataset.theme="pink"}}catch{}',
        }}
      />
      <RpgExplorationProvider>
        <GlobalVoxelClouds />
        <SiteHeader />
        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>
        <Footer />
        <FloatingIronMan />
        <AssistantCompanion />
      </RpgExplorationProvider>
    </div>
  );
}
