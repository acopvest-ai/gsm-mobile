"use client";

/**
 * Primary links with aria-current. The fallback is the same list while
 * the pathname is still unknown on a dynamic route.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/lib/shop-info";

export function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/modele") return pathname === href || pathname.startsWith("/reparatie/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ pathname }: { pathname?: string }) {
  return (
    <nav aria-label="Principal">
      <ul className="site-nav">
        {NAV_LINKS.map((link) => {
          const current = pathname !== undefined && isCurrent(pathname, link.href);
          return (
            <li key={link.href}>
              <Link href={link.href} aria-current={current ? "page" : undefined}>
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SiteNavFallback() {
  return <NavLinks />;
}

export function SiteNav() {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} />;
}
