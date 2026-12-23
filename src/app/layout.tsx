import type { Metadata, Viewport } from "next";
import {
  Instrument_Sans,
  Pixelify_Sans,
  Spline_Sans_Mono,
} from "next/font/google";
import { AssistantCompanion } from "@/components/assistant/assistant-companion";
import { Footer } from "@/components/footer/footer";
import { GlobalVoxelClouds } from "@/components/layout/global-voxel-clouds";
import { FloatingIronMan } from "@/components/pixel-sprites/floating-iron-man";
import { SkipToContentLink } from "@/components/layout/skip-link";
import { RpgExplorationProvider } from "@/components/rpg/rpg-exploration-provider";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const pixelifySans = Pixelify_Sans({
  variable: "--font-pixelify",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const splineSansMono = Spline_Sans_Mono({
  variable: "--font-spline-mono",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});

const siteTitle = "Hilmy Putra — Full-Stack Developer";
const siteDescription =
  "Personal portfolio of Hilmy Putra — Information Systems student and Full-Stack Developer building web applications and interactive digital experiences.";

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: "website",
    locale: "en_US",
    siteName: "Hilmy Putra",
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  themeColor: "#171B35",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${pixelifySans.variable} ${instrumentSans.variable} ${splineSansMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(localStorage.getItem("hilmy_portfolio_theme_v1")==="pink"){document.documentElement.dataset.theme="pink"}}catch{}',
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-deep-blue text-warm-cream font-body">
        <SkipToContentLink />
        <div className="flex min-h-full flex-1 flex-col pixel-grid-bg">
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
      </body>
    </html>
  );
}
