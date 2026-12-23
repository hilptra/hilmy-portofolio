"use client";

import { useTranslations } from "@/lib/i18n/use-translations";
import { useGlobalMotionPaused } from "@/lib/motion/global-motion";
import {
  setPortfolioTheme,
  usePortfolioTheme,
  type PortfolioTheme,
} from "@/lib/theme/theme-store";

interface ThemeSwitcherProps {
  variant?: "desktop" | "mobile";
  onSelect?: () => void;
}

/**
 * Pixel RPG theme switcher shared by the desktop HUD header and mobile drawer.
 * Highlights Midnight Fantasy (moon + star) and Pastel Candy Pink (pixel heart)
 * using semantic theme tokens with full keyboard & 44px mobile touch support.
 */
export function ThemeSwitcher({
  variant = "desktop",
  onSelect,
}: ThemeSwitcherProps) {
  const { t } = useTranslations();
  const theme = usePortfolioTheme();
  const motionPaused = useGlobalMotionPaused();

  const isMobile = variant === "mobile";
  const transitionClass = motionPaused
    ? "transition-none"
    : "transition-[background-color,color,border-color,transform] duration-150";

  function handleSelect(next: PortfolioTheme) {
    setPortfolioTheme(next);
    onSelect?.();
  }

  return (
    <div
      role="group"
      aria-label={t.header.themeGroupAria}
      className={`inline-flex items-center gap-0.5 rounded-sm border border-outline-variant/80 p-0.5 ${
        isMobile ? "min-h-11 bg-deep-blue" : "min-h-9 bg-midnight-navy"
      }`}
    >
      <button
        type="button"
        onClick={() => handleSelect("dark")}
        aria-pressed={theme === "dark"}
        aria-label={t.header.switchToDarkAria}
        className={`inline-flex items-center justify-center gap-1 rounded-xs font-label font-semibold cursor-pointer active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise ${
          isMobile
            ? "min-h-10 min-w-11 px-3 text-label-sm"
            : "min-h-7.5 px-2 text-[11px]"
        } ${transitionClass} ${
          theme === "dark"
            ? "bg-dark-indigo text-pixel-yellow"
            : "text-on-surface-variant hover:text-warm-cream"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          className="size-3.5 shrink-0"
          fill="currentColor"
        >
          <path d="M5 2H9V4H7V6H6V10H7V12H9V14H5V12H3V4H5V2Z" />
          <rect x="11" y="3" width="2" height="2" />
          <rect x="12" y="7" width="1.5" height="1.5" />
        </svg>
        <span>{t.header.themeDark}</span>
      </button>

      <button
        type="button"
        onClick={() => handleSelect("pink")}
        aria-pressed={theme === "pink"}
        aria-label={t.header.switchToPinkAria}
        className={`inline-flex items-center justify-center gap-1 rounded-xs font-label font-semibold cursor-pointer active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise ${
          isMobile
            ? "min-h-10 min-w-11 px-3 text-label-sm"
            : "min-h-7.5 px-2 text-[11px]"
        } ${transitionClass} ${
          theme === "pink"
            ? "bg-pixel-yellow text-[#2b1625]"
            : "text-on-surface-variant hover:text-warm-cream"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          className="size-3.5 shrink-0"
          fill="currentColor"
        >
          <path d="M3 4H6V5H7V6H9V5H10V4H13V5H14V8H13V10H11V12H9V13H7V12H5V10H3V8H2V5H3V4Z" />
        </svg>
        <span>{t.header.themePink}</span>
      </button>
    </div>
  );
}
