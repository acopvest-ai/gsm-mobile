/**
 * All models, filterable by brand and name. The list is read per request
 * so a staff edit shows without a rebuild.
 */
import type { Metadata } from "next";
import { Suspense } from "react";
import { fresh } from "@/components/public/fresh";
import { ModelBrowser } from "@/components/public/model-browser";
import { PageIntro, SkeletonGrid } from "@/components/public/page-intro";
import { getModels } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Modele",
  description: "Alege telefonul și vezi prețul fiecărei reparații, în lei.",
};

export default function ModelsPage() {
  return (
    <>
      <PageIntro
        label="Modele"
        text="Găsește-ți"
        payoff="telefonul."
        lead="Alege marca, apoi modelul. Pe pagina lui vezi prețul fiecărei reparații, stocul și termenul."
      />
      <section className="shell section--tight" aria-label="Lista de modele">
        <Suspense fallback={<SkeletonGrid count={9} />}>
          <ModelList />
        </Suspense>
      </section>
    </>
  );
}

async function ModelList() {
  const models = await fresh(() => getModels());
  return (
    <ModelBrowser
      models={models.map((model) => ({
        slug: model.slug,
        brand: model.brand,
        name: model.name,
        year: model.year,
      }))}
    />
  );
}
