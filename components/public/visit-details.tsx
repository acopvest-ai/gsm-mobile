/**
 * Visit block: address, email, phone, hours, and a live open/closed chip.
 * Placeholder details come from lib/shop-info.ts.
 */
import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { PopHeading } from "@/components/motion/pop-heading";
import { Reveal } from "@/components/motion/reveal";
import { OpenNow } from "@/components/public/open-now";
import { HOURS, SHOP } from "@/lib/shop-info";

type VisitDetailsProps = {
  heading?: string;
  showBookingLink?: boolean;
};

export function VisitDetails({
  heading = "Treci pe la atelier.",
  showBookingLink = false,
}: VisitDetailsProps) {
  return (
    <Reveal as="section" className="visit-card glass" aria-labelledby="vizita-titlu">
      <div style={{ display: "grid", gap: "1.25rem", alignContent: "start", justifyItems: "start" }}>
        <p className="t-label" data-reveal>
          Vizită
        </p>
        <PopHeading as="h2" id="vizita-titlu" className="t-h2" text={heading} />
        <p className="t-lead" data-reveal>
          Rezervi online un interval, vii cu telefonul, pleci cu el reparat. Fără cozi,
          fără surprize la preț.
        </p>
        <div data-reveal>
          <OpenNow />
        </div>
        {showBookingLink ? (
          <Link className="button" href="/contact#rezervare" data-reveal>
            Rezervă o reparație
            <IconArrow />
          </Link>
        ) : null}
      </div>
      <dl className="visit" data-reveal>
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
    </Reveal>
  );
}
