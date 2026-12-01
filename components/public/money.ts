/**
 * Formats a whole-leu shop price as RON.
 */
const ron = new Intl.NumberFormat("ro-RO", {
  style: "currency",
  currency: "RON",
  currencyDisplay: "code",
  maximumFractionDigits: 0,
});

export function formatRon(amount: number): string {
  return ron.format(amount);
}
