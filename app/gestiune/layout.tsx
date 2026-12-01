/**
 * Staff section shell. noindex applies to the login page and the desk.
 * Styles stay in this route so the public pages are unchanged.
 */
import type { Metadata } from "next";

import "./staff.css";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function GestiuneLayout({ children }: LayoutProps<"/gestiune">) {
  return <div className="staff">{children}</div>;
}
