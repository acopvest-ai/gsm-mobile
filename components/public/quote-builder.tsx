"use client";

/**
 * Pick one or more repairs for this model and see the running total.
 * The reserve button carries the model and the picked repairs into the
 * booking form. Checkboxes, so it works with keyboard and screen readers.
 */
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { IconArrow, IconCheck } from "@/components/icons";
import { gsap, motionAllowed, useGSAP } from "@/components/motion/gsap";
import { bookingHref } from "@/components/public/booking-href";
import { formatRon } from "@/components/public/money";

export type QuoteItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: "in_shop" | "order" | "unavailable";
  stockLabel: string;
  leadTime: string;
};

export function QuoteBuilder({ label, lines }: { label: string; lines: QuoteItem[] }) {
  const baseId = useId();
  const totalRef = useRef<HTMLElement>(null);
  const shownTotal = useRef(0);
  const [picked, setPicked] = useState<string[]>([]);

  const chosen = lines.filter((line) => picked.includes(line.id));
  const total = chosen.reduce((sum, line) => sum + line.price, 0);

  /* The total rolls to its new value instead of jumping. */
  useGSAP(
    () => {
      const node = totalRef.current;
      if (!node) return;
      if (!motionAllowed()) {
        shownTotal.current = total;
        node.textContent = formatRon(total);
        return;
      }
      const state = { v: shownTotal.current };
      gsap.to(state, {
        v: total,
        duration: 0.7,
        ease: "expo.out",
        onUpdate: () => {
          shownTotal.current = state.v;
          node.textContent = formatRon(Math.round(state.v));
        },
      });
      gsap.fromTo(node, { scale: 1.12 }, { scale: 1, duration: 0.6, ease: "back.out(3)" });
    },
    { dependencies: [total] },
  );

  const toggle = (id: string) =>
    setPicked((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  const defect = chosen.map((line) => line.name).join(", ");

  return (
    <div>
      <fieldset style={{ border: 0, margin: 0, padding: 0, minInlineSize: 0 }}>
        <legend className="t-label" style={{ marginBlockEnd: "1rem" }}>
          Alege reparațiile
        </legend>
        <ul className="quote-list">
          {lines.map((line) => {
            const id = `${baseId}-${line.id}`;
            return (
              <li key={line.id} className="quote-line" data-reveal>
                <input
                  id={id}
                  type="checkbox"
                  checked={picked.includes(line.id)}
                  onChange={() => toggle(line.id)}
                />
                <label htmlFor={id} className="glass">
                  <span className="quote-line__tick" aria-hidden="true">
                    <IconCheck />
                  </span>
                  <span className="quote-line__main">
                    <strong>{line.name}</strong>
                    <span>{line.description}</span>
                    <span className="quote-line__meta">
                      <span className="badge" data-stock={line.stock}>
                        {line.stockLabel}
                      </span>
                      <span className="badge">{line.leadTime}</span>
                    </span>
                  </span>
                  <span className="quote-line__price">{formatRon(line.price)}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
      <div className="summary-bar" role="region" aria-label="Total estimat">
        <p className="summary-bar__total" aria-live="polite">
          <small>
            {chosen.length === 0
              ? "Nicio reparație aleasă"
              : chosen.length === 1
                ? "1 reparație"
                : `${chosen.length} reparații`}
          </small>
          <strong ref={totalRef}>{formatRon(total)}</strong>
        </p>
        <Link className="button" href={bookingHref(label, defect || undefined)}>
          Rezervă
          <IconArrow />
        </Link>
      </div>
    </div>
  );
}
