"use client";

/**
 * "Deschis acum" / "Închis acum", computed in Europe/Bucharest time on the
 * visitor's device. Renders nothing on the server, so no stale status is cached.
 */
import { useSyncExternalStore } from "react";
import { HOURS } from "@/lib/shop-info";

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Bucharest",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function status(): string {
  const parts = Object.fromEntries(fmt.formatToParts(new Date()).map((p) => [p.type, p.value]));
  const day = DAYS.indexOf(parts.weekday ?? "");
  const now = `${parts.hour}:${parts.minute}`;
  const row = HOURS.find((item) => (item.days as readonly number[]).includes(day));
  if (row?.open && row.close && now >= row.open && now < row.close) {
    return `open|Deschis acum · până la ${row.close}`;
  }
  return "closed|Închis acum";
}

const subscribe = (notify: () => void) => {
  const timer = window.setInterval(notify, 60_000);
  return () => window.clearInterval(timer);
};

export function OpenNow() {
  const value = useSyncExternalStore(subscribe, status, () => "");
  if (!value) return null;
  const [state, label] = value.split("|");
  return (
    <span className="open-state chip glass glass--strong" data-open={state === "open"}>
      <span className="chip__dot" aria-hidden="true" />
      {label}
    </span>
  );
}
