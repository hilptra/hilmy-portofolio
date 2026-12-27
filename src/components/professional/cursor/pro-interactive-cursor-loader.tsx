"use client";

import dynamic from "next/dynamic";
import {
  useFinePointer,
  useProMotionDisabled,
} from "@/components/professional/motion/pro-motion";

const ProInteractiveCursor = dynamic(
  () =>
    import("./pro-interactive-cursor").then(
      (mod) => mod.ProInteractiveCursor,
    ),
  { ssr: false },
);

/**
 * Loads `ProInteractiveCursor` only when the active device supports a fine
 * pointer and Motion is enabled, keeping touch devices and reduced-motion
 * sessions free of cursor bundle download and setup work.
 */
export function ProInteractiveCursorLoader() {
  const isFinePointer = useFinePointer();
  const motionDisabled = useProMotionDisabled();

  if (!isFinePointer || motionDisabled) {
    return null;
  }

  return <ProInteractiveCursor />;
}
