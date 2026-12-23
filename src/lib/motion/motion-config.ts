export const MOTION_DURATION = {
  fast: 0.3,
  normal: 0.55,
  slow: 0.85,
} as const;

export const MOTION_EASE = {
  editorial: "power3.out",
  subtle: "power2.out",
} as const;

export const MOTION_STAGGER = {
  tight: 0.07,
  normal: 0.1,
} as const;

export const MOTION_SCROLL = {
  start: "top 86%",
  distance: 18,
} as const;

/** Matches only when the user has not requested reduced motion. */
export const MOTION_ALLOWED_QUERY = "(prefers-reduced-motion: no-preference)";
