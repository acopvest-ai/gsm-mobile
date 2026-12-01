/**
 * Contact URL that prefills the booking form. No cart and no payment.
 */
export function bookingHref(model: string, defect?: string): string {
  const params = new URLSearchParams();
  params.set("model", model);
  if (defect) params.set("defect", defect);
  return `/contact?${params.toString()}#rezervare`;
}
