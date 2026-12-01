/**
 * Accessories with a reserve link into the same booking form. No cart.
 */
import type { Metadata } from "next";
import { Suspense } from "react";
import { Reveal } from "@/components/motion/reveal";
import { bookingHref } from "@/components/public/booking-href";
import { fresh } from "@/components/public/fresh";
import { formatRon } from "@/components/public/money";
import { OfferCards } from "@/components/public/offer-cards";
import { PageIntro, SkeletonGrid } from "@/components/public/page-intro";
import { getAccessories, PRICE_NOTE } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Accesorii",
  description: "Folie, husă, cablu și încărcător. Le rezervi, fără plată online.",
};

export default function AccessoriesPage() {
  return (
    <>
      <PageIntro
        label="Accesorii"
        text="Mici lucruri care"
        payoff="salvează ecrane."
        lead="Rezervi în atelier și le montăm pe loc. Nu avem coș și nu încasăm online."
      />
      <section className="shell section--tight" aria-labelledby="lista-accesorii">
        <h2 id="lista-accesorii" className="visually-hidden">
          Lista de accesorii
        </h2>
        <Suspense fallback={<SkeletonGrid count={4} />}>
          <AccessoryList />
        </Suspense>
      </section>
    </>
  );
}

async function AccessoryList() {
  const accessories = await fresh(() => getAccessories());
  return (
    <Reveal>
      <OfferCards
        items={accessories.map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description,
          enabled: item.enabled,
          meta: formatRon(item.price),
          href: bookingHref(item.name, "Rezervare accesoriu"),
          action: "Rezervă",
        }))}
      />
      <p className="price-note" style={{ marginBlockStart: "1.25rem" }} data-reveal>
        {PRICE_NOTE}
      </p>
    </Reveal>
  );
}
