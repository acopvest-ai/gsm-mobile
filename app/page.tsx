/**
 * Acasă. Hero with the calibrated headline, live search and the device;
 * then brands, services with real "from" prices, the symptom picker, steps,
 * the numbers band, accessories, questions and the visit card.
 * Catalog reads stream inside Suspense; the search works before JavaScript.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { IconArrow, IconClock, IconShield, IconTag } from "@/components/icons";
import { PopHeading } from "@/components/motion/pop-heading";
import { Reveal } from "@/components/motion/reveal";
import { bookingHref } from "@/components/public/booking-href";
import { Counter } from "@/components/public/counter";
import { DeviceHero } from "@/components/public/device-hero";
import { Faq } from "@/components/public/faq";
import { fresh } from "@/components/public/fresh";
import { ModelSearch } from "@/components/public/model-search";
import { formatRon } from "@/components/public/money";
import { OfferCards } from "@/components/public/offer-cards";
import { fromLabel, priceFloors } from "@/components/public/price-floor";
import { RepairSteps } from "@/components/public/repair-steps";
import { SymptomPicker } from "@/components/public/symptom-picker";
import { VisitDetails } from "@/components/public/visit-details";
import { getAccessories, getModels, getShop } from "@/lib/catalog";

export const metadata: Metadata = {
  title: { absolute: "Volber · Atelier de reparații mobile" },
  description:
    "Spune-ne modelul. Îți spunem prețul reparației, în lei, înainte de predare.",
};

const BRANDS = [
  "Apple",
  "Samsung",
  "Google",
  "Xiaomi",
  "OnePlus",
  "Huawei",
  "Honor",
  "Motorola",
  "Oppo",
  "Realme",
  "Poco",
  "Nothing",
  "Nokia",
];

function SkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="skeleton" role="status" aria-label="Se încarcă">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero shell" aria-labelledby="hero-titlu">
        <div className="hero__grid">
          <div className="hero__copy">
            <span className="chip glass glass--strong">
              <span className="chip__dot" aria-hidden="true" />
              Atelier GSM · București
            </span>
            <PopHeading
              as="h1"
              id="hero-titlu"
              className="t-display"
              text="Telefonul tău, ca la"
              payoff="prima pornire."
              trigger="load"
              delay={0.1}
            />
            <Reveal className="hero__copy" y={20}>
              <p className="t-lead" data-reveal>
                Spune-ne modelul. Îți arătăm prețul reparației în lei, stocul și termenul,
                înainte să lași telefonul.
              </p>
              <div data-reveal style={{ inlineSize: "100%" }}>
                <ModelSearch />
              </div>
              <ul className="trust" data-reveal>
                <li>
                  <IconTag />
                  Preț înainte de predare
                </li>
                <li>
                  <IconClock />
                  Aceeași zi, dacă piesa e în stoc
                </li>
                <li>
                  <IconShield />
                  Garanție 90 de zile
                </li>
              </ul>
            </Reveal>
          </div>
          <DeviceHero />
        </div>
      </section>

      <div className="marquee" aria-label="Mărci reparate">
        <ul className="marquee__track">
          {[...BRANDS, ...BRANDS].map((brand, index) => (
            <li key={`${brand}-${index}`} aria-hidden={index >= BRANDS.length}>
              {brand}
            </li>
          ))}
        </ul>
      </div>

      <section className="section shell" aria-labelledby="servicii-titlu">
        <div className="section-head section-head--split">
          <div style={{ display: "grid", gap: "1rem" }}>
            <p className="t-label">Servicii</p>
            <PopHeading
              id="servicii-titlu"
              className="t-h2"
              text="Tot ce se poate strica,"
              payoff="pus la loc."
            />
          </div>
          <p className="t-lead">
            Prețul exact depinde de model. Aici vezi de la cât pornește fiecare reparație;
            caută telefonul pentru suma ta.
          </p>
        </div>
        <Suspense fallback={<SkeletonGrid count={6} />}>
          <HomeServices />
        </Suspense>
      </section>

      <section className="section--tight shell" aria-labelledby="simptom-titlu">
        <div className="section-head section-head--center">
          <p className="t-label">Nu știi ce are?</p>
          <PopHeading id="simptom-titlu" className="t-h2" text="Spune-ne ce" payoff="simți." />
        </div>
        <Reveal>
          <SymptomPicker />
        </Reveal>
      </section>

      <section className="section shell" aria-labelledby="pasi-titlu">
        <div className="section-head section-head--center">
          <p className="t-label">Cum lucrăm</p>
          <PopHeading
            id="pasi-titlu"
            className="t-h2"
            text="Patru pași. Zero"
            payoff="surprize."
          />
        </div>
        <Reveal>
          <RepairSteps />
        </Reveal>
      </section>

      <Suspense fallback={null}>
        <StatsBand />
      </Suspense>

      <section className="section shell" aria-labelledby="accesorii-titlu">
        <div className="section-head section-head--split">
          <div style={{ display: "grid", gap: "1rem" }}>
            <p className="t-label">Accesorii</p>
            <PopHeading
              id="accesorii-titlu"
              className="t-h2"
              text="Protejează-l de"
              payoff="data viitoare."
            />
          </div>
          <p className="t-lead">
            Folie, husă, cablu, încărcător. Le rezervi odată cu reparația, fără coș și fără
            plată online.
          </p>
        </div>
        <Suspense fallback={<SkeletonGrid />}>
          <HomeAccessories />
        </Suspense>
      </section>

      <section className="section--tight shell" aria-labelledby="faq-titlu">
        <div className="section-head section-head--center">
          <p className="t-label">Întrebări</p>
          <PopHeading id="faq-titlu" className="t-h2" text="Ce ne întreabă" payoff="toți." />
        </div>
        <Reveal>
          <Faq />
        </Reveal>
      </section>

      <div className="section--tight shell">
        <VisitDetails showBookingLink />
      </div>
    </>
  );
}

async function HomeServices() {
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
      <div className="action-row" style={{ marginBlockStart: "1.5rem" }} data-reveal>
        <Link className="text-link" href="/servicii">
          Toate serviciile
          <IconArrow width={16} height={16} />
        </Link>
      </div>
    </Reveal>
  );
}

async function StatsBand() {
  const [models, shop] = await Promise.all([
    fresh(() => getModels()),
    fresh(() => getShop()),
  ]);
  const brands = new Set(models.map((model) => model.brand)).size;
  const services = shop.services.filter((service) => service.enabled).length;
  return (
    <section className="dark-band section" aria-labelledby="cifre-titlu">
      <div className="shell">
        <div className="section-head section-head--split">
          <div style={{ display: "grid", gap: "1rem" }}>
            <p className="t-label">În cifre</p>
            <PopHeading
              id="cifre-titlu"
              className="t-h2"
              text="Un atelier mic, cu"
              payoff="listă mare."
            />
          </div>
          <p className="t-lead">
            Prețuri pe model, pentru telefoanele pe care le vezi pe stradă în fiecare zi.
          </p>
        </div>
        <Reveal as="ul" className="stats">
          <li data-reveal>
            <Counter value={models.length} />
            <p>modele cu preț în lei</p>
          </li>
          <li data-reveal>
            <Counter value={brands} />
            <p>mărci, de la Apple la Nothing</p>
          </li>
          <li data-reveal>
            <Counter value={services} />
            <p>tipuri de reparații</p>
          </li>
          <li data-reveal>
            <Counter value={90} />
            <p>zile garanție la piesa montată</p>
          </li>
        </Reveal>
      </div>
    </section>
  );
}

async function HomeAccessories() {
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
    </Reveal>
  );
}
