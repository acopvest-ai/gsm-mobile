/**
 * Shop-wide repairs with the lowest tier price each. The exact price is per
 * model, so every tile leads to the model list.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { IconArrow } from "@/components/icons";
import { Reveal } from "@/components/motion/reveal";
import { fresh } from "@/components/public/fresh";
import { OfferCards } from "@/components/public/offer-cards";
import { PageIntro, SkeletonGrid } from "@/components/public/page-intro";
import { fromLabel, priceFloors } from "@/components/public/price-floor";
import { RepairSteps } from "@/components/public/repair-steps";
import { getShop, PRICE_NOTE } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Servicii",
  description: "Display, baterie, port, cameră, sticlă spate și diagnostic.",
};

export default function ServicesPage() {
  return (
    <>
      <PageIntro
        label="Servicii"
        text="Reparații făcute"
        payoff="ca la carte."
        lead="Prețul depinde de model. Aici vezi de la cât pornește fiecare reparație; alege telefonul pentru suma exactă, stoc și termen."
      >
        <div className="action-row">
          <Link className="button" href="/modele">
            Alege modelul
            <IconArrow />
          </Link>
          <Link className="button button--quiet" href="/contact#rezervare">
            Rezervă un diagnostic
          </Link>
        </div>
      </PageIntro>
      <section className="shell section--tight" aria-labelledby="lista-servicii">
        <h2 id="lista-servicii" className="visually-hidden">
          Lista de servicii
        </h2>
        <Suspense fallback={<SkeletonGrid />}>
          <ServiceList />
        </Suspense>
      </section>
      <section className="shell section" aria-labelledby="pasi-titlu">
        <h2 id="pasi-titlu" className="t-label" style={{ marginBlockEnd: "1.5rem" }}>
          Cum decurge
        </h2>
        <Reveal>
          <RepairSteps />
        </Reveal>
      </section>
    </>
  );
}

async function ServiceList() {
  const shop = await fresh(() => getShop());
  const floors = priceFloors(shop);
  return (
    <Reveal>
      <OfferCards
        variant="services"
        items={shop.services.map((service) => ({
          id: service.id,
          name: service.name,
          description: service.description,
          enabled: service.enabled,
          meta: fromLabel(floors[service.id]),
          href: "/modele",
          action: "Alege modelul",
        }))}
      />
      <p className="price-note" style={{ marginBlockStart: "1.25rem" }} data-reveal>
        {shop.priceNote || PRICE_NOTE}
      </p>
    </Reveal>
  );
}
