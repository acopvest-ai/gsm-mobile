"use client";

/**
 * Calibrated headline. Each word locks in the way a repaired display does:
 * three sub-pixel ghosts (red, green, blue) start apart, swing through the
 * word with a spring, and settle into one sharp glyph. The payoff words sit in
 * the serif italic over a Spectrum stroke that draws once the line is set.
 *
 * Without JS or with reduced motion the heading is plain, fully visible text.
 */
import { useRef, type ElementType } from "react";
import { gsap, ScrollTrigger, motionAllowed, useGSAP } from "@/components/motion/gsap";

/** Sub-pixel order of an RGB stripe panel. */
const GHOSTS = ["#ff2d55", "#30d158", "#0a84ff"] as const;
/** How far each ghost starts from its word, in em, and which way. */
const GHOST_WAY = [
  [-0.42, 0.08],
  [0.04, -0.3],
  [0.42, 0.12],
] as const;

type Pop = {
  word: HTMLElement;
  ghosts: HTMLElement[];
  turn: number;
  state: { scale: number; alpha: number; lock: number; blur: number };
  drawn: string;
};

function readPops(root: HTMLElement): Pop[] {
  return Array.from(root.querySelectorAll<HTMLElement>("[data-pop]")).flatMap((el, index) => {
    const word = el.querySelector<HTMLElement>("[data-pop-word]");
    if (!word) return [];
    return [
      {
        word,
        ghosts: Array.from(el.querySelectorAll<HTMLElement>("[data-pop-ghost]")),
        turn: index % 2 === 0 ? -1 : 1,
        state: { scale: 0.62, alpha: 0, lock: 0, blur: 1 },
        drawn: "",
      },
    ];
  });
}

function drawPop(pop: Pop) {
  const { scale, alpha, lock, blur } = pop.state;
  const key = `${scale.toFixed(4)}|${alpha.toFixed(3)}|${lock.toFixed(4)}|${blur.toFixed(3)}`;
  if (key === pop.drawn) return;
  pop.drawn = key;
  const shown = Math.min(1, Math.max(0, alpha));
  /* Not clamped: the lock overshoots, so the ghosts swing through before settling. */
  const apart = 1 - lock;
  const turn = pop.turn * apart * 0.09;
  const lift = (1 - scale) * 0.45;
  pop.word.style.opacity = String(shown);
  pop.word.style.filter = blur > 0.01 ? `blur(${(blur * 10).toFixed(2)}px)` : "";
  pop.word.style.transform = `translateY(${lift.toFixed(4)}em) rotate(${turn.toFixed(4)}rad) scale(${scale.toFixed(4)})`;
  const ghostAlpha = shown * Math.min(1, Math.abs(apart) * 2.6) * 0.95;
  pop.ghosts.forEach((ghost, way) => {
    const [gx, gy] = GHOST_WAY[way];
    ghost.style.opacity = ghostAlpha.toFixed(3);
    ghost.style.transform = `translate(${(gx * apart).toFixed(4)}em, ${(gy * apart + lift).toFixed(4)}em) rotate(${(turn * (1 + way * 0.5)).toFixed(4)}rad) scale(${scale.toFixed(4)})`;
  });
}

function clearPop(pop: Pop) {
  for (const el of [pop.word, ...pop.ghosts]) {
    el.style.removeProperty("opacity");
    el.style.removeProperty("transform");
    el.style.removeProperty("filter");
  }
}

function Word({ text }: { text: string }) {
  return (
    <span data-pop>
      {GHOSTS.map((color) => (
        <span key={color} data-pop-ghost aria-hidden="true" style={{ color }}>
          {text}
        </span>
      ))}
      <span data-pop-word>{text}</span>
    </span>
  );
}

type PopHeadingProps = {
  as?: ElementType;
  text: string;
  /** Last words, set in the serif italic with the Spectrum stroke. */
  payoff?: string;
  /** Text after the payoff, such as a full stop. */
  tail?: string;
  className?: string;
  id?: string;
  /** "load" plays right away (first screen); "scroll" waits for the viewport. */
  trigger?: "load" | "scroll";
  delay?: number;
};

export function PopHeading({
  as: Tag = "h2",
  text,
  payoff,
  tail,
  className,
  id,
  trigger = "scroll",
  delay = 0,
}: PopHeadingProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || !motionAllowed()) return;
      const pops = readPops(el);
      const bar = el.querySelector<HTMLElement>("[data-bar]");
      pops.forEach(drawPop);
      if (bar) {
        gsap.set(bar, { scaleX: 0 });
        bar.classList.add("is-armed");
      }
      el.classList.add("is-armed");

      const intro = gsap.timeline({
        paused: true,
        delay,
        onUpdate: () => pops.forEach(drawPop),
      });
      pops.forEach((pop, index) => {
        const at = index * 0.075;
        intro
          .to(pop.state, { scale: 1, duration: 0.75, ease: "back.out(2.4)" }, at)
          .to(pop.state, { alpha: 1, duration: 0.22, ease: "none" }, at)
          .to(pop.state, { blur: 0, duration: 0.55, ease: "power2.out" }, at)
          .to(pop.state, { lock: 1, duration: 1.15, ease: "elastic.out(1, 0.42)" }, at + 0.06);
      });
      if (bar) {
        intro.to(
          bar,
          { scaleX: 1, duration: 0.8, ease: "expo.out" },
          Math.max(0.3, pops.length * 0.075 + 0.2),
        );
      }

      let trig: ScrollTrigger | undefined;
      if (trigger === "load") intro.play();
      else
        trig = ScrollTrigger.create({
          trigger: el,
          start: "top 88%",
          once: true,
          onEnter: () => {
            intro.play();
          },
        });

      return () => {
        trig?.kill();
        intro.kill();
        pops.forEach(clearPop);
        el.classList.remove("is-armed");
        bar?.classList.remove("is-armed");
      };
    },
    { scope: root, dependencies: [text, payoff] },
  );

  const words = text.split(/\s+/).filter(Boolean);
  const payoffWords = payoff ? payoff.split(/\s+/).filter(Boolean) : [];

  return (
    <Tag ref={root} id={id} className={className} data-pop-heading="">
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <Word text={word} />{" "}
        </span>
      ))}
      {payoffWords.length > 0 ? (
        <span className="t-payoff">
          {payoffWords.map((word, index) => (
            <span key={`${word}-${index}`}>
              <Word text={word} />
              {index < payoffWords.length - 1 ? " " : null}
            </span>
          ))}
          <span data-bar className="spectrum-bar" aria-hidden="true" />
        </span>
      ) : null}
      {tail ? <Word text={tail} /> : null}
    </Tag>
  );
}
