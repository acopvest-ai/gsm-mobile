/**
 * Lowest tier price per service, for "de la … lei" on shop-wide pages.
 * Reads the same tier table the per-model quote uses, so it never invents a price.
 */
import type { ServiceId, ShopFile } from "@/lib/catalog";
import { formatRon } from "@/components/public/money";

export function priceFloors(shop: ShopFile): Partial<Record<ServiceId, number>> {
  const floors: Partial<Record<ServiceId, number>> = {};
  for (const tier of Object.values(shop.tiers)) {
    for (const [id, cell] of Object.entries(tier) as [ServiceId, { price: number }][]) {
      if (!Number.isFinite(cell.price) || cell.price <= 0) continue;
      const current = floors[id];
      if (current === undefined || cell.price < current) floors[id] = cell.price;
    }
  }
  return floors;
}

export function fromLabel(price: number | undefined): string | undefined {
  return price === undefined ? undefined : `de la ${formatRon(price)}`;
}
