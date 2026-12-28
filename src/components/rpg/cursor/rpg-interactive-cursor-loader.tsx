"use client";

import dynamic from "next/dynamic";
import { useDocumentVisible } from "@/lib/motion/global-motion";
import { useFinePointer } from "@/lib/motion/fine-pointer";
import { useRpgMotionDisabled } from "@/lib/rpg/reduced-motion";

const RpgInteractiveCursor = dynamic(
  () =>
    import("./rpg-interactive-cursor").then((mod) => mod.RpgInteractiveCursor),
  { ssr: false },
);

/**
 * Lazy-loads `RpgInteractiveCursor` only on fine-pointer desktop devices
 * when motion is enabled and the tab is visible.
 */
export function RpgInteractiveCursorLoader() {
  const finePointer = useFinePointer();
  const motionDisabled = useRpgMotionDisabled();
  const documentVisible = useDocumentVisible();

  if (!finePointer || motionDisabled || !documentVisible) {
    return null;
  }

  return <RpgInteractiveCursor />;
}
