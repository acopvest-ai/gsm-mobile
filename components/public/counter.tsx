"use client";

/**
 * A number that counts up once when it scrolls into view. The final value is
 * in the HTML, so it reads correctly without JS and for screen readers.
 */
import { useRef } from "react";
import { gsap, ScrollTrigger, motionAllowed, useGSAP } from "@/components/motion/gsap";

export function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const el = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const node = el.current;
      if (!node || !motionAllowed()) return;
      const state = { v: 0 };
      const write = () => {
        node.textContent = `${Math.round(state.v)}${suffix}`;
      };
      write();
      const trigger = ScrollTrigger.create({
        trigger: node,
        start: "top 90%",
        once: true,
        onEnter: () => {
          gsap.to(state, { v: value, duration: 1.8, ease: "expo.out", onUpdate: write });
        },
      });
      return () => {
        trigger.kill();
        node.textContent = `${value}${suffix}`;
      };
    },
    { dependencies: [value, suffix] },
  );

  return (
    <span ref={el} className="t-metric">
      {value}
      {suffix}
    </span>
  );
}
