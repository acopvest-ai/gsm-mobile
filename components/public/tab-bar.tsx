"use client";

/**
 * Phone tab bar, the way a native app keeps its sections under the thumb.
 * Shown below 52rem only (CSS); the header links cover wider screens.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBag, IconChat, IconGrid, IconHome, IconWrench } from "@/components/icons";
import { isCurrent } from "@/components/public/site-nav";
import { NAV_LINKS } from "@/lib/shop-info";

const ICONS = {
  "/": IconHome,
  "/modele": IconGrid,
  "/servicii": IconWrench,
  "/accesorii": IconBag,
  "/contact": IconChat,
} as const;

function Tabs({ pathname }: { pathname?: string }) {
  return (
    <nav className="tab-bar glass glass--strong" aria-label="Secțiuni">
      <ul>
        {NAV_LINKS.map((link) => {
          const Icon = ICONS[link.href];
          const current = pathname !== undefined && isCurrent(pathname, link.href);
          return (
            <li key={link.href}>
              <Link href={link.href} aria-current={current ? "page" : undefined}>
                <Icon />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function TabBarFallback() {
  return <Tabs />;
}

export function TabBar() {
  return <Tabs pathname={usePathname()} />;
}
