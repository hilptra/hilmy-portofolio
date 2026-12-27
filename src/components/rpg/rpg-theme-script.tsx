"use client";

import { THEME_STORAGE_KEY } from "@/lib/theme/theme-store";

const THEME_INIT_SCRIPT = `try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="pink"){document.documentElement.dataset.theme="pink"}}catch{}`;

/**
 * Inline pre-paint theme initializer that renders as executable `text/javascript`
 * during SSR and inert `text/plain` on client renders so React 19 never warns
 * when `RpgLayout` mounts on client navigation while preventing FOUC on hard load.
 */
export function RpgThemeScript() {
  const scriptType =
    typeof window === "undefined" ? "text/javascript" : "text/plain";

  return (
    <script
      id="rpg-theme-init"
      type={scriptType}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
    />
  );
}
