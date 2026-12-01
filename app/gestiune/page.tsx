/**
 * Staff desk route. The catalog streams behind Suspense; this page is noindex.
 */
import type { Metadata } from "next";
import { Suspense } from "react";

import { StaffDesk } from "@/components/staff/staff-desk";

export const metadata: Metadata = {
  title: "Gestiune",
  robots: {
    index: false,
    follow: false,
  },
};

export default function GestiunePage(props: PageProps<"/gestiune">) {
  return (
    <Suspense fallback={<p className="staff-status">Se încarcă gestiunea…</p>}>
      <StaffDesk searchParams={props.searchParams} />
    </Suspense>
  );
}
