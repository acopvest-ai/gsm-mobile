/**
 * Search results for the same GET query as the home field.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { bookingHref } from "@/components/public/booking-href";
import { fresh } from "@/components/public/fresh";
import { ModelSearch } from "@/components/public/model-search";
import { firstParam } from "@/components/public/params";
import { searchModels } from "@/lib/catalog";
import { IconChevron } from "@/components/icons";
import { PageIntro } from "@/components/public/page-intro";

export const metadata: Metadata = {
  title: "Căutare",
  description: "Caută modelul și deschide prețul reparației.",
};

const RESULT_LIMIT = 24;

export default function SearchPage(props: PageProps<"/cauta">) {
  return (
    <>
      <PageIntro label="Căutare" text="Caută" payoff="modelul." />
      <div className="shell section--tight" style={{ display: "grid", gap: "1.5rem" }}>
        <Suspense fallback={<p className="page-status">Se caută…</p>}>
          <SearchResults searchParams={props.searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function SearchResults({
  searchParams,
}: {
  searchParams: PageProps<"/cauta">["searchParams"];
}) {
  const params = await searchParams;
  const query = firstParam(params.q, 80);
  const matches = query ? await fresh(() => searchModels(query)) : [];
  const shown = matches.slice(0, RESULT_LIMIT);

  return (
    <>
      <ModelSearch key={query} initialQuery={query} />
      {query === "" ? (
        <p className="t-body">Scrie modelul, de exemplu iPhone 13.</p>
      ) : (
        <section aria-labelledby="rezultate-titlu" style={{ display: "grid", gap: "1rem" }}>
          <h2 id="rezultate-titlu" className="t-h3">Rezultate pentru „{query}”</h2>
          {shown.length === 0 ? (
            <div className="empty-state glass">
              <p className="t-body">Nu găsim modelul în listă. Poți rezerva oricum și notăm numele.</p>
              <Link className="button" href={bookingHref(query)}>
                Rezervă acest model
              </Link>
            </div>
          ) : (
            <>
              {matches.length > shown.length ? (
                <p className="hint">
                  Primele {shown.length} din {matches.length}. Restrânge căutarea.
                </p>
              ) : (
                <p className="hint">
                  {shown.length === 1 ? "Un model." : `${shown.length} modele.`}
                </p>
              )}
              <ul className="result-list">
                {shown.map((model) => (
                  <li key={model.slug}>
                    <Link className="model-tile glass" href={`/reparatie/${model.slug}`}>
                      <span className="model-tile__thumb" aria-hidden="true" />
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
            </>
          )}
        </section>
      )}
    </>
  );
}
