/**
 * Visit details and the booking form side by side. The model and defect
 * query values prefill the form.
 */
import type { Metadata } from "next";
import { Suspense } from "react";
import { IconClock, IconShield, IconTag } from "@/components/icons";
import { BookingForm } from "@/components/public/booking-form";
import { OpenNow } from "@/components/public/open-now";
import { PageIntro } from "@/components/public/page-intro";
import { firstParam } from "@/components/public/params";
import { HOURS, SHOP } from "@/lib/shop-info";

export const metadata: Metadata = {
  title: "Contact și rezervare",
  description: "Programul atelierului și formularul de rezervare.",
};

export default function ContactPage(props: PageProps<"/contact">) {
  return (
    <>
      <PageIntro
        label="Contact"
        text="Rezervă un"
        payoff="interval."
        lead="Lași numele și telefonul, alegi când vii. Nu trimitem email și nu încasăm online: te sunăm noi."
      />
      <div className="shell section--tight booking-layout">
        <aside className="visit-card glass" style={{ gridTemplateColumns: "1fr" }} aria-label="Detalii vizită">
          <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
            <OpenNow />
            <ul className="trust" style={{ flexDirection: "column", gap: "0.6rem" }}>
              <li>
                <IconTag />
                Prețul îl confirmăm la diagnostic
              </li>
              <li>
                <IconClock />
                Aceeași zi, dacă piesa e în stoc
              </li>
              <li>
                <IconShield />
                Garanție 90 de zile la piesa montată
              </li>
            </ul>
          </div>
          <dl className="visit">
            <div>
              <dt>Adresă</dt>
              <dd>{SHOP.address}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a>
              </dd>
            </div>
            <div>
              <dt>Telefon</dt>
              <dd>{SHOP.phone}</dd>
            </div>
            <div>
              <dt>Program</dt>
              <dd>
                <ul className="hours">
                  {HOURS.map((row) => (
                    <li key={row.label}>
                      <span>{row.label}</span>
                      <span>{row.open ? `${row.open}–${row.close}` : "Închis"}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </aside>
        <Suspense fallback={<p className="page-status">Se încarcă formularul…</p>}>
          <BookingGate searchParams={props.searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function BookingGate({
  searchParams,
}: {
  searchParams: PageProps<"/contact">["searchParams"];
}) {
  const params = await searchParams;
  const model = firstParam(params.model, 120);
  const defect = firstParam(params.defect, 300);
  return (
    <section id="rezervare">
      <BookingForm key={`${model}\n${defect}`} defaultModel={model} defaultDefect={defect} />
    </section>
  );
}
