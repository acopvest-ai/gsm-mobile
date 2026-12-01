/**
 * Footer: brand line, links, visit details, hours, and the oversized
 * wordmark that closes every page. The credit is the model-data attribution.
 */
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { MODEL_DATA_CREDIT } from "@/lib/catalog";
import { HOURS, NAV_LINKS, SHOP } from "@/lib/shop-info";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="site-footer__grid">
          <div style={{ display: "grid", gap: "1rem", alignContent: "start" }}>
            <Link className="brand" href="/" aria-label="Volber, acasă">
              <BrandMark />
              <span className="brand-lockup" aria-hidden="true">
                <span className="brand-name">volber</span>
                <span className="brand-kicker">GSM ATELIER</span>
              </span>
            </Link>
            <p className="t-body" style={{ maxInlineSize: "22rem" }}>
              Reparăm telefoane cu grijă de atelier. Prețul îl afli înainte să lași
              telefonul.
            </p>
          </div>
          <div>
            <h2 className="t-label">Navigare</h2>
            <ul>
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="t-label">Vizită</h2>
            <address>
              <ul>
                <li style={{ minBlockSize: "2.5rem", display: "flex", alignItems: "center" }}>
                  {SHOP.address}
                </li>
                <li>
                  <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a>
                </li>
                <li style={{ minBlockSize: "2.5rem", display: "flex", alignItems: "center" }}>
                  Telefon: {SHOP.phone}
                </li>
              </ul>
            </address>
          </div>
          <div>
            <h2 className="t-label">Program</h2>
            <ul className="hours" style={{ color: "var(--color-ink-2)" }}>
              {HOURS.map((row) => (
                <li key={row.label}>
                  <span>{row.label}</span>
                  <span>{row.open ? `${row.open}–${row.close}` : "Închis"}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="footer-word" aria-hidden="true">
          volber
        </p>
        <div className="site-footer__base">
          <p>© {SHOP.legal}. Preț în lei, fără plată online.</p>
          <p>{MODEL_DATA_CREDIT}</p>
        </div>
      </div>
    </footer>
  );
}
