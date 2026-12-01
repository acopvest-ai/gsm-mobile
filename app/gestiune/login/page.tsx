/**
 * Staff login. A valid cookie skips the form. The password never appears in the address.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { LoginForm } from "@/components/staff/login-form";
import { hasStaffSession } from "@/lib/auth";
import { LOGIN_NOTICES, type LoginNotice } from "@/lib/staff-notices";

export const metadata: Metadata = {
  title: "Intră în gestiune",
  robots: {
    index: false,
    follow: false,
  },
};

function loginNotice(code: string): string | null {
  if (!Object.hasOwn(LOGIN_NOTICES, code)) return null;
  return LOGIN_NOTICES[code as LoginNotice];
}

async function LoginPanel({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (await hasStaffSession()) redirect("/gestiune");
  const params = await searchParams;
  const raw = params.eroare;
  const code = Array.isArray(raw) ? raw[0] : raw;
  return <LoginForm message={typeof code === "string" ? loginNotice(code) : null} />;
}

export default function LoginPage(props: PageProps<"/gestiune/login">) {
  return (
    <Suspense fallback={<p className="staff-status">Se încarcă…</p>}>
      <LoginPanel searchParams={props.searchParams} />
    </Suspense>
  );
}
