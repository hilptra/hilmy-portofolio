import type { Metadata } from "next";
import { Manrope, Pixelify_Sans, Poppins, Spline_Sans_Mono } from "next/font/google";
import { PixelSlashCursor } from "@/components/effects/pixel-slash-cursor";
import { SkipToContentLink } from "@/components/layout/skip-link";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const pixelifySans = Pixelify_Sans({
  variable: "--font-pixelify",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${poppins.variable} ${pixelifySans.variable} ${manrope.variable} ${splineSansMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SkipToContentLink />
        {children}
        <PixelSlashCursor />
      </body>
    </html>
  );
}
