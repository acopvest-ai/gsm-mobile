"use client";

/**
 * Four steps from search to pick-up. A Spectrum line draws across the steps
 * as the section scrolls through, and each index lights as the line reaches it.
 */
import { useRef } from "react";
import { gsap, motionAllowed, useGSAP } from "@/components/motion/gsap";

const STEPS = [
  { title: "Cauți modelul", text: "Un câmp. Marca și numele, cum le știi." },
  { title: "Vezi prețul și stocul", text: "Lei, termen și dacă piesa e în atelier sau se comandă." },
  { title: "Rezervi un interval", text: "Lași numele și telefonul. Nu plătești online." },
  { title: "Aduci telefonul", text: "Confirmăm prețul la diagnostic, înainte de reparație." },
] as const;

export function RepairSteps() {
  const root = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || !motionAllowed()) return;
      const line = el.querySelector<HTMLElement>("[data-line]");
      const dots = gsap.utils.toArray<HTMLElement>(".step__index", el);
      if (!line) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 55%", scrub: 0.8 },
      });
      tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 }, 0);
      dots.forEach((dot, index) => {
        tl.fromTo(
          dot,
          { scale: 0.7, backgroundColor: "#c9c9d2" },
          { scale: 1, backgroundColor: "#0b0b0f", duration: 0.12, ease: "back.out(3)" },
          (index / Math.max(1, dots.length - 1)) * 0.88,
        );
      });
    },
    { scope: root },
  );

  return (
    <ol ref={root} className="steps">
      <li className="steps__line" aria-hidden="true">
        <span data-line />
      </li>
      {STEPS.map((step, index) => (
        <li key={step.title} className="step glass" data-reveal>
          <span className="step__index" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3 className="t-h3">{step.title}</h3>
          <p className="t-body" style={{ fontSize: "0.94rem" }}>
            {step.text}
          </p>
        </li>
      ))}
    </ol>
  );
}
