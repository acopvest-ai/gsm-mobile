"use client";

/**
 * Every model, by brand. A segmented control picks the brand, a field
 * narrows by name, and each tile opens the model's price list. Tiles
 * re-enter with a short stagger when the filter changes.
 */
import Link from "next/link";
import { useDeferredValue, useId, useMemo, useRef, useState } from "react";
import { IconChevron, IconSearch } from "@/components/icons";
import { gsap, motionAllowed, useGSAP } from "@/components/motion/gsap";

export type BrowserModel = { slug: string; brand: string; name: string; year: number };

const BRAND_HUES: Record<string, string> = {
  Apple: "linear-gradient(160deg,#dfe6f2,#8a96ad)",
  Samsung: "linear-gradient(160deg,#5b8cff,#1d3a8f)",
  Google: "linear-gradient(160deg,#ffd36b,#ff6b6b 50%,#4f8bff)",
  Xiaomi: "linear-gradient(160deg,#ffb36b,#ff6a1a)",
  Poco: "linear-gradient(160deg,#ffe86b,#ffb000)",
  OnePlus: "linear-gradient(160deg,#ff6b7a,#b3001b)",
  Nothing: "linear-gradient(160deg,#f2f2f2,#9a9a9a)",
};

export function ModelBrowser({ models }: { models: BrowserModel[] }) {
  const fieldId = useId();
  const grid = useRef<HTMLUListElement>(null);
  const brands = useMemo(() => {
    const counts = new Map<string, number>();
    for (const model of models) counts.set(model.brand, (counts.get(model.brand) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [models]);
  const [brand, setBrand] = useState<string>("Toate");
  const [text, setText] = useState("");
  const query = useDeferredValue(text.trim().toLowerCase());

  const shown = useMemo(
    () =>
      models
        .filter((model) => brand === "Toate" || model.brand === brand)
        .filter((model) =>
          query === "" ? true : `${model.brand} ${model.name}`.toLowerCase().includes(query),
        )
        .sort((a, b) => b.year - a.year || a.name.localeCompare(b.name, "ro")),
    [models, brand, query],
  );

  useGSAP(
    () => {
      if (!grid.current || !motionAllowed()) return;
      const tiles = gsap.utils.toArray<HTMLElement>(".model-tile", grid.current).slice(0, 24);
      gsap.fromTo(
        tiles,
        { opacity: 0, y: 14, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
          ease: "expo.out",
          stagger: 0.018,
          clearProps: "transform,opacity",
        },
      );
    },
    { scope: grid, dependencies: [brand, query] },
  );

  return (
    <div>
      <div className="browser-tools">
        <div className="segmented glass glass--strong" role="group" aria-label="Marca">
          {[["Toate", models.length] as const, ...brands].map(([name, count]) => (
            <button
              key={name}
              type="button"
              aria-pressed={brand === name}
              onClick={() => setBrand(name)}
            >
              {name}
              <small>{count}</small>
            </button>
          ))}
        </div>
        <div className="filter-field glass glass--strong">
          <IconSearch />
          <label htmlFor={fieldId} className="visually-hidden">
            Filtrează după nume
          </label>
          <input
            id={fieldId}
            type="search"
            placeholder="Filtrează după nume"
            autoComplete="off"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </div>
        <p className="hint" aria-live="polite">
          {shown.length === 1 ? "Un model." : `${shown.length} modele.`}
        </p>
      </div>
      {shown.length === 0 ? (
        <div className="empty-state glass">
          <p className="t-h3">Nu găsim modelul.</p>
          <p className="t-body">Rezervă oricum și scrie numele lui. Te sunăm cu prețul.</p>
          <Link className="button" href={`/contact?model=${encodeURIComponent(text)}#rezervare`}>
            Rezervă acest model
          </Link>
        </div>
      ) : (
        <ul ref={grid} className="result-list">
          {shown.map((model) => (
            <li key={model.slug}>
              <Link className="model-tile glass" href={`/reparatie/${model.slug}`}>
                <span
                  className="model-tile__thumb"
                  style={
                    BRAND_HUES[model.brand]
                      ? ({ "--thumb": BRAND_HUES[model.brand] } as React.CSSProperties)
                      : undefined
                  }
                  aria-hidden="true"
                />
                <span className="model-tile__name">
                  <strong>{model.name}</strong>
                  <span>
                    {model.brand} · {model.year}
                  </span>
                </span>
                <IconChevron />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
