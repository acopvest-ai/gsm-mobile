"use client";

/**
 * Model search. The GET form works without JavaScript.
 * Suggestions come from the server, so the model list is not in the bundle.
 */
import { useEffect, useId, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { suggestModels } from "@/app/cauta/suggest";
import { IconSearch } from "@/components/icons";

type Suggestion = Awaited<ReturnType<typeof suggestModels>>[number];

type ModelSearchProps = {
  initialQuery?: string;
};

export function ModelSearch({ initialQuery = "" }: ModelSearchProps) {
  const router = useRouter();
  const inputId = useId();
  const listId = useId();
  const hintId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const requestId = useRef(0);
  const [query, setQuery] = useState(initialQuery);
  const [touched, setTouched] = useState(false);
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<Suggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [settledFor, setSettledFor] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!touched) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    const current = ++requestId.current;
    const timer = window.setTimeout(() => {
      startTransition(async () => {
        try {
          const next = await suggestModels(trimmed);
          if (current !== requestId.current) return;
          setOptions(next);
          setOpen(next.length > 0);
          setActiveIndex(-1);
        } catch {
          if (current !== requestId.current) return;
          setOptions([]);
          setOpen(false);
        } finally {
          if (current === requestId.current) setSettledFor(trimmed);
        }
      });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [query, touched]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node) || !formRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (options.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index + 1) % options.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index <= 0 ? options.length - 1 : index - 1));
    } else if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "Enter" && open && activeIndex >= 0) {
      event.preventDefault();
      const choice = options[activeIndex];
      if (choice) router.push(`/reparatie/${choice.slug}`);
    }
  }

  const trimmedQuery = query.trim();
  const showList = open && options.length > 0;
  const status = !touched || trimmedQuery.length < 2
    ? ""
    : settledFor !== trimmedQuery || pending
      ? "Se caută sugestii."
      : options.length > 0
        ? `${options.length} ${options.length === 1 ? "sugestie" : "sugestii"}.`
        : "Niciun model în sugestii. Poți căuta oricum.";

  return (
    <search className="model-search">
      <form ref={formRef} method="get" action="/cauta">
        <label htmlFor={inputId}>Modelul telefonului</label>
        <div className="model-search__row glass glass--strong">
          <IconSearch />
          <input
            id={inputId}
            name="q"
            type="search"
            role="combobox"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={80}
            placeholder="iPhone 15, Galaxy S24, Pixel 9…"
            defaultValue={initialQuery}
            aria-autocomplete="list"
            aria-expanded={showList}
            aria-controls={listId}
            aria-activedescendant={
              showList && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
            }
            aria-describedby={hintId}
            onChange={(event) => {
              const next = event.target.value;
              setTouched(true);
              setQuery(next);
              if (next.trim().length < 2) {
                requestId.current += 1;
                setOpen(false);
                setOptions([]);
                setSettledFor(null);
              }
            }}
            onKeyDown={onKeyDown}
          />
          <button className="button" type="submit">
            Vezi prețul
          </button>
        </div>
        <p id={hintId} className="hint">
          Scrie marca și modelul. Poți trimite formularul direct.
        </p>
        <ul
          id={listId}
          role="listbox"
          className="model-search__panel glass glass--strong"
          aria-label="Modele găsite"
          hidden={!showList}
        >
          {options.map((option, index) => (
            <li key={option.slug} role="presentation">
              <Link
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                href={`/reparatie/${option.slug}`}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <span>
                  {option.brand} {option.name}
                </span>
                <span>{option.year}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="visually-hidden" aria-live="polite">
          {status}
        </p>
      </form>
    </search>
  );
}
