/**
 * Floating glass island: mark, wordmark, primary links and the booking CTA.
 * On phones the links move to the bottom tab bar (components/public/tab-bar.tsx).
 */
import { Suspense } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { SiteNav, SiteNavFallback } from "@/components/public/site-nav";

export function SiteHeader() {
  return (
    <header className="site-header" data-scrolled="false">
      <div className="site-header__bar glass glass--strong">
        <Link className="brand" href="/" aria-label="Volber, acasă">
          <BrandMark />
          <span className="brand-lockup" aria-hidden="true">
            <span className="brand-name">volber</span>
            <span className="brand-kicker">GSM ATELIER</span>
          </span>
        </Link>
        <Suspense fallback={<SiteNavFallback />}>
          <SiteNav />
        </Suspense>
        <Link className="button button--small header-cta" href="/contact#rezervare">
          Rezervă
        </Link>
      </div>
    </header>
  );
}
