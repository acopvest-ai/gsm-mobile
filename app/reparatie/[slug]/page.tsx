/**
 * One model: price, time, and stock for each offered repair, with a
 * builder that totals the picked repairs and carries them into the booking.
 * Disabled lines stay hidden. Diagnostic remains the fallback.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { IconChevron } from "@/components/icons";
import { PopHeading } from "@/components/motion/pop-heading";
import { Reveal } from "@/components/motion/reveal";
import { DeviceHero } from "@/components/public/device-hero";
import { fresh } from "@/components/public/fresh";
import { SkeletonGrid } from "@/components/public/page-intro";
import { QuoteBuilder } from "@/components/public/quote-builder";
import { getModel, PRICE_NOTE, resolveQuote } from "@/lib/catalog";

type RepairProps = PageProps<"/reparatie/[slug]">;

export async function generateMetadata(props: RepairProps): Promise<Metadata> {
  const { slug } = await props.params;
  const model = await fresh(() => getModel(slug));
  if (!model) return { title: "Model negăsit" };
  const label = `${model.brand} ${model.name}`;
  return {
    title: `Reparație ${label}`,
    description: `Preț orientativ în lei, stoc și termen pentru ${label}.`,
  };
}

export default function RepairPage(props: RepairProps) {
  return (
    <Suspense
      fallback={
        <div className="shell page-intro">
          <SkeletonGrid count={3} />
        </div>
      }
    >
      <QuoteBody params={props.params} />
    </Suspense>
  );
}

async function QuoteBody({ params }: { params: RepairProps["params"] }) {
  const { slug } = await params;
  const model = await fresh(() => getModel(slug));
  if (!model) notFound();
  const quote = await resolveQuote(model);
  const offered = quote.services.filter((line) => line.enabled);
  const hidden = quote.services.length - offered.length;
  const label = `${model.brand} ${model.name}`;
  const note = quote.priceNote || PRICE_NOTE;

  return (
    <article className="shell">
      <header className="page-intro">
        <nav aria-label="Firul paginii" className="t-label" style={{ marginBlockEnd: "1rem" }}>
          <Link href="/modele" style={{ color: "inherit", display: "inline-flex", alignItems: "center", gap: "0.3rem", minBlockSize: "2.75rem" }}>
            Modele
            <IconChevron width={12} height={12} />
            {model.brand}
          </Link>
        </nav>
        <div className="quote-hero">
          <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
            <PopHeading
              as="h1"
              className="t-h1"
              text={model.brand}
              payoff={model.name}
              trigger="load"
            />
            <p className="t-lead">
              Lansat în {model.year}. Bifează ce vrei să reparăm: vezi totalul în lei,
              stocul și termenul, apoi rezervi.
            </p>
            {hidden > 0 ? (
              <p className="t-body">
                Pentru acest model, o parte din reparații nu sunt în ofertă. Diagnosticul
                rămâne deschis.
              </p>
            ) : null}
          </div>
          <DeviceHero compact />
        </div>
      </header>
      <Reveal as="section" aria-labelledby="preturi-titlu">
        <h2 id="preturi-titlu" className="visually-hidden">
          Prețuri pentru {label}
        </h2>
        <QuoteBuilder
          label={label}
          lines={offered.map((line) => ({
            id: line.id,
            name: line.name,
            description: line.description,
            price: line.price,
            stock: line.stock,
            stockLabel: line.stockLabel,
            leadTime: line.leadTime,
          }))}
        />
        <p className="price-note" style={{ marginBlockStart: "1rem" }}>
          {note}
        </p>
        {note !== PRICE_NOTE ? <p className="price-note">{PRICE_NOTE}</p> : null}
      </Reveal>
    </article>
  );
}
