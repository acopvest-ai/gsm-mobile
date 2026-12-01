/**
 * One service or accessory: name, short description, and on or off.
 * Accessory price is shown and is not part of this form.
 */
import { saveOffering } from "@/app/gestiune/actions";

import { SubmitButton } from "./submit-button";

export function OfferingForm({
  kind,
  id,
  name,
  description,
  enabled,
  priceLabel,
  lockOn,
  query,
  modelSlug,
}: {
  kind: "service" | "accessory";
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  priceLabel?: string;
  lockOn?: boolean;
  query: string;
  modelSlug: string;
}) {
  const base = `${kind}-${id}`;
  const titleId = `${base}-title`;

  return (
    <form
      className="staff-card"
      action={saveOffering}
      aria-labelledby={titleId}
      key={`${id}:${name}:${description}:${enabled}:${priceLabel ?? ""}`}
    >
      <h3 id={titleId}>{name}</h3>
      {priceLabel ? <p className="staff-meta">{priceLabel}</p> : null}
      {lockOn ? <p className="staff-meta">Diagnosticul rămâne disponibil.</p> : null}
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="q" value={query} />
      <input type="hidden" name="model" value={modelSlug} />
      <div className="staff-field">
        <label htmlFor={`${base}-name`}>
          Nume <span aria-hidden="true">*</span>
        </label>
        <p id={`${base}-name-hint`} className="staff-hint">
          Între 2 și 80 de caractere.
        </p>
        <input
          id={`${base}-name`}
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={80}
          defaultValue={name}
          autoComplete="off"
          enterKeyHint="next"
          aria-describedby={`${base}-name-hint`}
        />
        <p className="staff-error">Eroare: numele are între 2 și 80 de caractere.</p>
      </div>
      <div className="staff-field">
        <label htmlFor={`${base}-description`}>
          Descriere scurtă <span aria-hidden="true">*</span>
        </label>
        <p id={`${base}-description-hint`} className="staff-hint">
          Între 2 și 240 de caractere.
        </p>
        <textarea
          id={`${base}-description`}
          name="description"
          required
          minLength={2}
          maxLength={240}
          rows={3}
          defaultValue={description}
          autoComplete="off"
          aria-describedby={`${base}-description-hint`}
        />
        <p className="staff-error">Eroare: descrierea are între 2 și 240 de caractere.</p>
      </div>
      <fieldset className="staff-set">
        <legend>Stare</legend>
        <div className="staff-choices">
          <div className="staff-choice">
            <input
              id={`${base}-on`}
              type="radio"
              name="enabled"
              value="true"
              defaultChecked={enabled || lockOn}
              required
            />
            <label htmlFor={`${base}-on`}>Activ</label>
          </div>
          {lockOn ? null : (
            <div className="staff-choice">
              <input
                id={`${base}-off`}
                type="radio"
                name="enabled"
                value="false"
                defaultChecked={!enabled}
                required
              />
              <label htmlFor={`${base}-off`}>Oprit</label>
            </div>
          )}
        </div>
      </fieldset>
      <SubmitButton>{`Salvează ${name}`}</SubmitButton>
    </form>
  );
}
