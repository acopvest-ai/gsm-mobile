/**
 * Price, stock, and offer flag for one repair on one model.
 * Diagnostic cannot be removed. Stock labels come from the catalog.
 */
import { saveRepair } from "@/app/gestiune/actions";
import { STOCK_LABELS, type QuoteLine, type StockStatus } from "@/lib/catalog";

import { SubmitButton } from "./submit-button";

const STOCKS: StockStatus[] = ["in_shop", "order", "unavailable"];

export function RepairForm({
  modelSlug,
  line,
  removed,
  serviceEnabled,
  query,
}: {
  modelSlug: string;
  line: QuoteLine;
  removed: boolean;
  serviceEnabled: boolean;
  query: string;
}) {
  const base = `repair-${modelSlug}-${line.id}`;
  const titleId = `${base}-title`;
  const lockOn = line.id === "diagnostic";
  const state = removed ? "Scoasă din ofertă" : line.overridden ? "Excepție" : "Palier";

  return (
    <form
      className="staff-card"
      action={saveRepair}
      aria-labelledby={titleId}
      key={`${line.id}:${line.price}:${line.stock}:${removed}`}
    >
      <h4 id={titleId}>{line.name}</h4>
      <p className="staff-meta">{state}</p>
      <p className="staff-meta">{line.description}</p>
      {serviceEnabled ? null : (
        <p className="staff-meta">Serviciul este oprit pentru tot atelierul.</p>
      )}
      <input type="hidden" name="model" value={modelSlug} />
      <input type="hidden" name="serviceId" value={line.id} />
      <input type="hidden" name="q" value={query} />
      <div className="staff-field">
        <label htmlFor={`${base}-price`}>
          Preț (lei) <span aria-hidden="true">*</span>
        </label>
        <p id={`${base}-price-hint`} className="staff-hint">
          Întreg, de la 0 la 20.000.
        </p>
        <input
          id={`${base}-price`}
          name="price"
          type="text"
          inputMode="numeric"
          pattern="[0-9]+"
          required
          maxLength={5}
          defaultValue={String(line.price)}
          autoComplete="off"
          enterKeyHint="next"
          spellCheck={false}
          aria-describedby={`${base}-price-hint`}
        />
        <p className="staff-error">Eroare: introdu un preț întreg, în lei.</p>
      </div>
      <fieldset className="staff-set">
        <legend>Stoc</legend>
        <div className="staff-choices">
          {STOCKS.map((status) => {
            const inputId = `${base}-stock-${status}`;
            return (
              <div className="staff-choice" key={status}>
                <input
                  id={inputId}
                  type="radio"
                  name="stock"
                  value={status}
                  defaultChecked={line.stock === status}
                  required
                />
                <label htmlFor={inputId}>{STOCK_LABELS[status]}</label>
              </div>
            );
          })}
        </div>
      </fieldset>
      <fieldset className="staff-set">
        <legend>Ofertă</legend>
        <div className="staff-choices">
          <div className="staff-choice">
            <input
              id={`${base}-offer`}
              type="radio"
              name="enabled"
              value="true"
              defaultChecked={!removed || lockOn}
              required
            />
            <label htmlFor={`${base}-offer`}>În ofertă</label>
          </div>
          {lockOn ? null : (
            <div className="staff-choice">
              <input
                id={`${base}-remove`}
                type="radio"
                name="enabled"
                value="false"
                defaultChecked={removed}
                required
              />
              <label htmlFor={`${base}-remove`}>Scoasă din ofertă</label>
            </div>
          )}
        </div>
      </fieldset>
      <SubmitButton>{`Salvează ${line.name}`}</SubmitButton>
    </form>
  );
}
