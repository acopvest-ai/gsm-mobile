"use client";

/**
 * Inertial scroll (Lenis) driven by the GSAP ticker, so ScrollTrigger and the
 * wheel share one clock. Skipped for reduced motion and touch-only devices,
 * which keep native scrolling. Also flags the header once the page scrolls.
 */
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/components/motion/gsap";

export function SmoothScroll() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    const flag = () => {
      header?.setAttribute("data-scrolled", window.scrollY > 24 ? "true" : "false");
    };
    flag();
    window.addEventListener("scroll", flag, { passive: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduce || !fine) {
      return () => window.removeEventListener("scroll", flag);
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      anchors: { offset: -96 },
    });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener("scroll", flag);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
