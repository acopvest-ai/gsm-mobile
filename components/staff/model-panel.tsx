/**
 * Search the seeded models, edit one model's repairs, and put removed repairs back.
 */
import { restoreRepair } from "@/app/gestiune/actions";
import type { PhoneModel, Quote, ShopFile } from "@/lib/catalog";

import { RepairForm } from "./repair-form";
import { SubmitButton } from "./submit-button";

function modelHref(query: string, slug: string): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  params.set("model", slug);
  return `/gestiune?${params.toString()}`;
}

export function ModelPanel({
  query,
  matches,
  extra,
  selected,
  unknownModel,
  quote,
  shop,
  models,
}: {
  query: string;
  matches: PhoneModel[];
  extra: number;
  selected: PhoneModel | null;
  unknownModel: boolean;
  quote: Quote | null;
  shop: ShopFile;
  models: PhoneModel[];
}) {
  const names = new Map(models.map((model) => [model.slug, model]));
  const removed = shop.overrides
    .filter((row) => row.enabled === false && row.serviceId !== "diagnostic")
    .flatMap((row) => {
      const model = names.get(row.modelSlug);
      const service = shop.services.find((item) => item.id === row.serviceId);
      if (!model || !service) return [];
      return [{ row, model, service }];
    })
    .sort(
      (left, right) =>
        left.model.name.localeCompare(right.model.name, "ro") ||
        left.service.name.localeCompare(right.service.name, "ro"),
    );

  return (
    <section id="modele" className="staff-section" aria-labelledby="modele-title">
      <h2 id="modele-title">Modele</h2>
      <search>
        <form
          key={query}
          className="staff-search"
          action="/gestiune"
          method="get"
          aria-labelledby="modele-title"
        >
          <div className="staff-field">
            <label htmlFor="model-q">Caută modelul</label>
            <input
              id="model-q"
              name="q"
              type="search"
              defaultValue={query}
              maxLength={80}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
            />
          </div>
          <button className="staff-submit staff-submit--block" type="submit">
            Caută
          </button>
        </form>
      </search>
      {query && matches.length === 0 ? (
        <p className="staff-meta" role="status">
          Niciun model pentru această căutare.
        </p>
      ) : null}
      {matches.length > 0 ? (
        <ul className="staff-results">
          {matches.map((model) => {
            const current = selected?.slug === model.slug;
            return (
              <li key={model.slug}>
                <a href={modelHref(query, model.slug)} aria-current={current ? "true" : undefined}>
                  {model.brand} · {model.name} · {model.year}
                  {current ? <span className="staff-meta"> ales</span> : null}
                </a>
              </li>
            );
          })}
        </ul>
      ) : null}
      {extra > 0 ? (
        <p className="staff-meta">
          {extra === 1
            ? "Mai este un model. Îngustează căutarea."
            : `Mai sunt ${extra} modele. Îngustează căutarea.`}
        </p>
      ) : null}
      {unknownModel ? (
        <p className="staff-alert" role="alert">
          Eroare: modelul nu este în lista atelierului.
        </p>
      ) : null}
      {selected && quote ? (
        <div className="staff-editor">
          <h3>
            {selected.brand} · {selected.name}
          </h3>
          <p className="staff-meta">{quote.priceNote}</p>
          {quote.services.map((line) => {
            const service = shop.services.find((item) => item.id === line.id);
            const removedLine = shop.overrides.some(
              (row) =>
                row.modelSlug === selected.slug && row.serviceId === line.id && row.enabled === false,
            );
            return (
              <RepairForm
                key={line.id}
                modelSlug={selected.slug}
                line={line}
                removed={removedLine}
                serviceEnabled={service?.enabled ?? true}
                query={query}
              />
            );
          })}
        </div>
      ) : null}
      <h3>Scoase din ofertă</h3>
      {removed.length === 0 ? (
        <p className="staff-meta">Nicio reparație scoasă din ofertă.</p>
      ) : (
        <ul className="staff-restore">
          {removed.map(({ row, model, service }) => {
            const labelId = `restore-${row.modelSlug}-${row.serviceId}`;
            return (
              <li key={`${row.modelSlug}-${row.serviceId}`}>
                <form action={restoreRepair} aria-labelledby={labelId}>
                  <p id={labelId}>
                    {model.brand} · {model.name} · {service.name}
                  </p>
                  <input type="hidden" name="model" value={row.modelSlug} />
                  <input type="hidden" name="serviceId" value={row.serviceId} />
                  <input type="hidden" name="q" value={query} />
                  <SubmitButton>{`Pune ${service.name} pentru ${model.name} înapoi în ofertă`}</SubmitButton>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
