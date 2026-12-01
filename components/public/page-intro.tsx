/**
 * Opening of an inner page: label, calibrated headline, one lead line and
 * optional actions. The headline plays on load.
 */
import type { ReactNode } from "react";
import { PopHeading } from "@/components/motion/pop-heading";
import { Reveal } from "@/components/motion/reveal";

export function PageIntro({
  label,
  text,
  payoff,
  lead,
  children,
}: {
  label: string;
  text: string;
  payoff?: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-intro shell">
      <div className="page-intro__inner">
        <p className="t-label">{label}</p>
        <PopHeading as="h1" className="t-h1" text={text} payoff={payoff} trigger="load" />
        <Reveal className="page-intro__inner" y={18}>
          {lead ? (
            <p className="t-lead" data-reveal>
              {lead}
            </p>
          ) : null}
          {children ? <div data-reveal style={{ inlineSize: "100%" }}>{children}</div> : null}
        </Reveal>
      </div>
    </header>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="skeleton" role="status" aria-label="Se încarcă">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  );
}
