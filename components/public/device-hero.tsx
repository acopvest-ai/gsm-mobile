"use client";

/**
 * Hero device. A generic glass phone running the Volber check: a ring fills
 * to 100 while each part ticks off, then it holds and loops. The phone tilts
 * toward the pointer and floats against the scroll. Two glass chips orbit it.
 * Reduced motion: the finished check, still.
 */
import { useRef } from "react";
import { IconCheck, IconShield, IconTag } from "@/components/icons";
import { gsap, motionAllowed, useGSAP } from "@/components/motion/gsap";

const CHECKS = ["Display", "Baterie", "Port încărcare", "Cameră", "Difuzor"] as const;
const RING = 2 * Math.PI * 46;

export function DeviceHero({ compact = false }: { compact?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = stage.current;
      if (!root) return;
      const device = root.querySelector<HTMLElement>(".device");
      const arc = root.querySelector<SVGCircleElement>("[data-ring]");
      const value = root.querySelector<HTMLElement>("[data-ring-value]");
      const rows = gsap.utils.toArray<HTMLElement>("[data-check]", root);
      const chips = gsap.utils.toArray<HTMLElement>(".float-chip", root);
      if (!device || !arc || !value) return;

      if (!motionAllowed()) {
        arc.style.strokeDashoffset = "0";
        value.textContent = "100";
        rows.forEach((row) => row.setAttribute("data-done", "true"));
        return;
      }

      /* Entrance: the phone rises out of depth, chips follow. */
      gsap.from(device, {
        y: 80,
        rotateX: 28,
        rotateY: -16,
        scale: 0.86,
        opacity: 0,
        duration: 1.6,
        ease: "expo.out",
        delay: 0.15,
      });
      gsap.from(chips, {
        y: 30,
        scale: 0.8,
        opacity: 0,
        filter: "blur(10px)",
        duration: 1.1,
        ease: "back.out(1.8)",
        stagger: 0.15,
        delay: 0.9,
      });
      chips.forEach((chip, index) => {
        gsap.to(chip, {
          y: index % 2 === 0 ? -10 : 10,
          duration: 3.2 + index,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          delay: 2,
        });
      });

      /* The check loop. */
      const meter = { v: 0 };
      const loop = gsap.timeline({ repeat: -1, repeatDelay: 2.2, delay: 1.1 });
      loop
        .call(() => rows.forEach((row) => row.setAttribute("data-done", "false")))
        .set(meter, { v: 0 })
        .to(meter, {
          v: 100,
          duration: 3.4,
          ease: "power2.inOut",
          onUpdate: () => {
            arc.style.strokeDashoffset = String(RING * (1 - meter.v / 100));
            value.textContent = String(Math.round(meter.v));
          },
        });
      rows.forEach((row, index) => {
        loop.call(() => row.setAttribute("data-done", "true"), [], 0.5 + index * 0.62);
      });

      /* Scroll: the phone drifts up and turns a little as the hero leaves. */
      gsap.to(device, {
        yPercent: -8,
        rotateZ: -3,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.6 },
      });

      /* Pointer tilt, fine pointers only. */
      if (!window.matchMedia("(pointer: fine)").matches) return;
      const rx = gsap.quickTo(device, "rotateX", { duration: 0.8, ease: "power3.out" });
      const ry = gsap.quickTo(device, "rotateY", { duration: 0.8, ease: "power3.out" });
      const move = (event: PointerEvent) => {
        const box = root.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        ry(x * 18);
        rx(-y * 14);
      };
      const leave = () => {
        rx(0);
        ry(0);
      };
      window.addEventListener("pointermove", move);
      root.addEventListener("pointerleave", leave);
      return () => {
        window.removeEventListener("pointermove", move);
        root.removeEventListener("pointerleave", leave);
      };
    },
    { scope: stage },
  );

  return (
    <div
      ref={stage}
      className="device-stage"
      style={compact ? { minBlockSize: "auto" } : undefined}
      aria-hidden="true"
    >
      <div className="device">
        <div className="device__screen">
          <div className="device__island">
            <i />
          </div>
          <div className="device__status">
            <span>10:08</span>
            <span>5G ▮▮▮</span>
          </div>
          <div className="device__ui">
            <p className="device__title">Verificare Volber</p>
            <p className="device__sub">Diagnostic în atelier</p>
            <div className="device__ring">
              <svg viewBox="0 0 100 100">
                <defs>
                  <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#5b8cff" />
                    <stop offset="0.5" stopColor="#b18cff" />
                    <stop offset="1" stopColor="#ffb36b" />
                  </linearGradient>
                </defs>
                <circle cx="50" cy="50" r="46" fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="6" />
                <circle
                  data-ring
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="url(#ring-grad)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={RING}
                  strokeDashoffset={0}
                />
              </svg>
              <div>
                <strong data-ring-value>100</strong>
                <small>stare</small>
              </div>
            </div>
            <ul className="device__list">
              {CHECKS.map((check) => (
                <li key={check} data-check data-done="true">
                  <span>{check}</span>
                  <span className="device__check">
                    <IconCheck />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="device__home" />
        </div>
      </div>
      {compact ? null : (
        <>
          <div className="float-chip float-chip--a glass glass--strong">
            <span className="float-chip__icon">
              <IconTag />
            </span>
            <span>
              Preț în lei
              <small>înainte de predare</small>
            </span>
          </div>
          <div className="float-chip float-chip--b glass glass--strong">
            <span className="float-chip__icon">
              <IconShield />
            </span>
            <span>
              Garanție 90 de zile
              <small>la piesa montată</small>
            </span>
          </div>
        </>
      )}
    </div>
  );
}
