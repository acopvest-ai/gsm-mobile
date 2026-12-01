"use client";

/**
 * Scroll reveal. Every [data-reveal] inside rises out of a soft blur, in
 * batches, as it reaches the viewport. Content stays in normal flow and is
 * fully visible without JS or with reduced motion.
 */
import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger, motionAllowed, useGSAP } from "@/components/motion/gsap";

type RevealProps = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  id?: string;
  "aria-labelledby"?: string;
  /** Distance in px each item rises. */
  y?: number;
  stagger?: number;
};

export function Reveal({
  as: Tag = "div",
  className,
  children,
  y = 36,
  stagger = 0.085,
  ...rest
}: RevealProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || !motionAllowed()) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", el);
      if (items.length === 0) return;
      items.forEach((item) => item.classList.add("is-armed"));
      gsap.set(items, { opacity: 0, y, scale: 0.975, filter: "blur(8px)" });

      const batch = ScrollTrigger.batch(items, {
        start: "top 92%",
        once: true,
        onEnter: (group) => {
          gsap.to(group, {
            opacity: 1,
            y: 0,
            scale: 1,
            filter: "blur(0px)",
            duration: 1.05,
            ease: "expo.out",
            stagger,
            overwrite: true,
            onComplete: () => {
              gsap.set(group, { clearProps: "transform,filter" });
            },
          });
        },
      });

      return () => {
        batch.forEach((trigger) => trigger.kill());
        items.forEach((item) => item.classList.remove("is-armed"));
      };
    },
    { scope: root },
  );

  return (
    <Tag ref={root} className={className} {...rest}>
      {children}
    </Tag>
  );
}
