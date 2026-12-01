/**
 * Staff edits to shop.json.
 * A repair override stores price or stock only when they differ from the model tier.
 * enabled false removes that repair. Putting it back either deletes a disable-only
 * row or writes enabled true when a price or stock override must stay.
 */
import {
  ACCESSORY_IDS,
  CatalogError,
  SERVICE_IDS,
  type AccessoryId,
  type PhoneModel,
  type ServiceId,
  type ServiceOverride,
  type ShopFile,
  type StockStatus,
} from "@/lib/catalog";

export type OfferingKind = "service" | "accessory";

export type OfferingFields = {
  name: string;
  description: string;
  enabled: boolean;
};

export type RepairFields = {
  price: number;
  stock: StockStatus;
  enabled: boolean;
};

function isServiceId(value: string): value is ServiceId {
  return SERVICE_IDS.includes(value as ServiceId);
}

function isAccessoryId(value: string): value is AccessoryId {
  return ACCESSORY_IDS.includes(value as AccessoryId);
}

function overrideIndex(shop: ShopFile, modelSlug: string, serviceId: ServiceId): number {
  return shop.overrides.findIndex(
    (row) => row.modelSlug === modelSlug && row.serviceId === serviceId,
  );
}

/** Update one service or accessory. Accessory price is left as it is. */
export function applyOfferingEdit(
  shop: ShopFile,
  kind: OfferingKind,
  id: string,
  fields: OfferingFields,
): ShopFile {
  const next = structuredClone(shop);
  if (kind === "service") {
    if (!isServiceId(id)) throw new CatalogError("Serviciu necunoscut.");
    const service = next.services.find((item) => item.id === id);
    if (!service) throw new CatalogError("Serviciu necunoscut.");
    if (id === "diagnostic" && !fields.enabled) {
      throw new CatalogError("Diagnosticul rămâne disponibil.");
    }
    service.name = fields.name;
    service.description = fields.description;
    service.enabled = fields.enabled;
    return next;
  }
  if (!isAccessoryId(id)) throw new CatalogError("Accesoriu necunoscut.");
  const accessory = next.accessories.find((item) => item.id === id);
  if (!accessory) throw new CatalogError("Accesoriu necunoscut.");
  accessory.name = fields.name;
  accessory.description = fields.description;
  accessory.enabled = fields.enabled;
  return next;
}

/** Upsert or clear the override for one model and one repair. */
export function applyRepairEdit(
  shop: ShopFile,
  model: PhoneModel,
  serviceId: ServiceId,
  fields: RepairFields,
): ShopFile {
  if (!isServiceId(serviceId)) throw new CatalogError("Serviciu necunoscut.");
  if (serviceId === "diagnostic" && !fields.enabled) {
    throw new CatalogError("Diagnosticul rămâne disponibil.");
  }
  const next = structuredClone(shop);
  const cell = next.tiers[model.tier]?.[serviceId];
  if (!cell) throw new CatalogError("Palier necunoscut.");
  const index = overrideIndex(next, model.slug, serviceId);
  const priceDiffers = fields.price !== cell.price;
  const stockDiffers = fields.stock !== cell.stock;
  if (fields.enabled && !priceDiffers && !stockDiffers) {
    if (index !== -1) next.overrides.splice(index, 1);
    return next;
  }
  const override: ServiceOverride = {
    modelSlug: model.slug,
    serviceId,
  };
  if (priceDiffers) override.price = fields.price;
  if (stockDiffers) override.stock = fields.stock;
  if (!fields.enabled) override.enabled = false;
  if (index === -1) next.overrides.push(override);
  else next.overrides[index] = override;
  return next;
}

/**
 * Put one repair back on the model.
 * A row that only turned the repair off is removed. A row that also changes
 * price or stock stays, with enabled true.
 */
export function restoreModelRepair(
  shop: ShopFile,
  modelSlug: string,
  serviceId: ServiceId,
): ShopFile {
  if (!isServiceId(serviceId)) throw new CatalogError("Serviciu necunoscut.");
  const next = structuredClone(shop);
  const index = overrideIndex(next, modelSlug, serviceId);
  if (index === -1) {
    next.overrides.push({ modelSlug, serviceId, enabled: true });
    return next;
  }
  const current = next.overrides[index];
  if (current?.price === undefined && current?.stock === undefined) {
    next.overrides.splice(index, 1);
    return next;
  }
  const restored: ServiceOverride = { modelSlug, serviceId, enabled: true };
  if (current?.price !== undefined) restored.price = current.price;
  if (current?.stock !== undefined) restored.stock = current.stock;
  next.overrides[index] = restored;
  return next;
}
