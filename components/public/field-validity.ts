/**
 * Syncs aria-invalid with :user-invalid inside one form.
 * The error id in data-error is added to aria-describedby only while shown.
 */
export function bindFieldValidity(root: HTMLElement): () => void {
  const announcer = root.querySelector<HTMLElement>("[data-announcer]");
  let announceTimer = 0;
  let announcedField: Element | null = null;
  const flagged = new WeakSet<Element>();
  const announced = new WeakSet<Element>();

  const fields = () =>
    [...root.querySelectorAll<HTMLElement>("input, textarea, select")].filter(
      (element) => element.closest('[aria-hidden="true"]') === null,
    );

  const linkError = (element: HTMLElement, shown: boolean) => {
    const errorId = element.dataset.error;
    if (!errorId) return;
    const ids = (element.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length > 0) element.setAttribute("aria-describedby", ids.join(" "));
    else element.removeAttribute("aria-describedby");
  };

  const spokenText = (node: HTMLElement) => {
    const copy = node.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("[aria-hidden='true']").forEach((hidden) => hidden.remove());
    return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
  };

  const announceError = (element: HTMLElement) => {
    if (!announcer) return;
    const errorId = element.dataset.error;
    const error = errorId ? document.getElementById(errorId) : null;
    if (!error) return;
    const label = element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement ||
      element instanceof HTMLSelectElement
      ? element.labels?.[0]
      : undefined;
    const prefix = label ? `${spokenText(label)}: ` : "";
    window.clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = element;
    announceTimer = window.setTimeout(() => {
      announcer.textContent = prefix + spokenText(error);
    }, 500);
  };

  const syncAria = (target: EventTarget | null, announce = false) => {
    if (!(target instanceof HTMLElement)) return;
    if (!target.matches("input, select, textarea")) return;
    if (target.closest('[aria-hidden="true"]')) return;
    const invalid = target.matches(":user-invalid");
    const radio = target instanceof HTMLInputElement && target.type === "radio";
    const markInvalid = (value: "true" | "false") => {
      if (!radio) target.setAttribute("aria-invalid", value);
    };
    if (invalid) {
      if (announce && !announced.has(target)) {
        announceError(target);
        announced.add(target);
      }
      markInvalid("true");
      linkError(target, true);
      flagged.add(target);
      return;
    }
    if (flagged.has(target) || target.getAttribute("aria-invalid") !== "true") {
      markInvalid("false");
      linkError(target, false);
      flagged.delete(target);
      announced.delete(target);
      if (announcedField === target) {
        window.clearTimeout(announceTimer);
        if (announcer) announcer.textContent = "";
      }
    }
  };

  const onBlur = (event: Event) => syncAria(event.target, true);
  const onInput = (event: Event) => {
    if (event.target instanceof HTMLElement && event.target.hasAttribute("aria-invalid")) {
      syncAria(event.target);
    }
  };
  const onChange = (event: Event) => syncAria(event.target, true);
  const onInvalid = (event: Event) => {
    if (event.target instanceof HTMLElement) announced.add(event.target);
    syncAria(event.target);
  };

  for (const element of fields()) syncAria(element);

  root.addEventListener("blur", onBlur, true);
  root.addEventListener("input", onInput);
  root.addEventListener("change", onChange);
  root.addEventListener("invalid", onInvalid, true);

  return () => {
    window.clearTimeout(announceTimer);
    root.removeEventListener("blur", onBlur, true);
    root.removeEventListener("input", onInput);
    root.removeEventListener("change", onChange);
    root.removeEventListener("invalid", onInvalid, true);
  };
}
