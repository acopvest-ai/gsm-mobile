"use client";

/**
 * One place that registers GSAP plugins, so every motion module imports
 * the same configured instance.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };

/** True when the document was flagged motion-capable before paint (see app/layout.tsx). */
export function motionAllowed(): boolean {
  return (
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("motion")
  );
}
