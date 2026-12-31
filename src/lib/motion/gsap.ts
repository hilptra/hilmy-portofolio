"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOTION_DURATION, MOTION_EASE } from "./motion-config";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
  ScrollTrigger.config({
    ignoreMobileResize: true,
  });
  gsap.defaults({
    ease: MOTION_EASE.editorial,
    duration: MOTION_DURATION.normal,
  });
}

export { gsap, ScrollTrigger, useGSAP };
