/**
 * GSM Volber catalog.
 *
 * Reads data/models.json and data/shop.json with async fs on every call so
 * Next.js (cacheComponents) does not freeze a static JSON import at build
 * time. A process cache keyed by mtime skips repeat parses; invalidateCatalog()
 * drops it after a staff write. Public pages should call these from a
 * Suspense boundary, because the read is uncached request-time IO.
 *
 * A quote starts from the model's tier price and stock. A row in
 * shop.overrides replaces only the fields it sets. Diagnostic stays enabled
 * so a missing part still has a next step.
 */
import { randomUUID } from "node:crypto";
import { readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export const SERVICE_IDS = [
  "display",
  "baterie",
  "port-incarcare",
  "camera-spate",
  "sticla-spate",
  "diagnostic",
] as const;

export const ACCESSORY_IDS = ["folie", "husa", "cablu", "incarcator"] as const;

export const TIER_IDS = [
  "apple-standard",
  "apple-pro",
  "apple-pro-max",
  "samsung-a",
  "samsung-s",
  "samsung-fold",
  "xiaomi-mid",
  "xiaomi-flagship",
  "generic",
] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];
export type AccessoryId = (typeof ACCESSORY_IDS)[number];
export type TierId = (typeof TIER_IDS)[number];
export type StockStatus = "in_shop" | "order" | "unavailable";

export const STOCK_LABELS: Record<StockStatus, string> = {
  in_shop: "În stoc",
  order: "Se comandă",
  unavailable: "Indisponibil",
};

export const LEAD_TIME_LABELS: Record<StockStatus, string> = {
  in_shop: "Ridicare în aceeași zi",
  order: "1–2 zile lucrătoare",
  unavailable: "Fără termen",
};

export const PRICE_NOTE = "Preț orientativ, confirmat la diagnostic.";

export const MODEL_DATA_CREDIT =
  "Date despre modele: TechAPI, licență CC-BY-SA 4.0";

export class CatalogError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CatalogError";
  }
}

export type PhoneModel = {
  slug: string;
  brand: string;
  name: string;
  year: number;
  tier: TierId;
  techApiSlug: string;
};

export type ServiceDefinition = {
  id: ServiceId;
  name: string;
  description: string;
  enabled: boolean;
};

export type AccessoryDefinition = {
  id: AccessoryId;
  name: string;
  description: string;
  enabled: boolean;
  price: number;
};

export type TierCell = {
  price: number;
  stock: StockStatus;
};

export type ServiceOverride = {
  modelSlug: string;
  serviceId: ServiceId;
  price?: number;
  stock?: StockStatus;
  enabled?: boolean;
};

export type ShopFile = {
  priceNote: string;
  services: ServiceDefinition[];
  accessories: AccessoryDefinition[];
  tiers: Record<TierId, Record<ServiceId, TierCell>>;
  overrides: ServiceOverride[];
};

export type QuoteLine = {
  id: ServiceId;
  name: string;
  description: string;
  price: number;
  stock: StockStatus;
  stockLabel: string;
  leadTime: string;
  enabled: boolean;
  overridden: boolean;
};

export type Quote = {
  model: PhoneModel;
  priceNote: string;
  services: QuoteLine[];
};

export type RepairRequestInput = {
  name: string;
  phone: string;
  model: string;
  defect: string;
  interval: string;
  message: string;
};

export type RepairRequest = RepairRequestInput & {
  id: string;
  createdAt: string;
};

type CacheSlot<T> = {
  mtimeMs: number;
  generation: number;
  value: T;
};

let cacheGeneration = 0;
let modelsSlot: CacheSlot<PhoneModel[]> | null = null;
let shopSlot: CacheSlot<ShopFile> | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

function dataFile(name: string): string {
  return path.join(process.cwd(), "data", name);
}

function delayMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function errorCode(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = error.code;
    return typeof code === "string" ? code : "";
  }
  return "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseJson(raw: string, label: string): unknown {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw new CatalogError(`${label} nu este JSON valid.`);
  }
}

function readText(value: unknown, label: string, min: number, max: number): string {
  if (typeof value !== "string") throw new CatalogError(`${label} trebuie să fie text.`);
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed.length < min || trimmed.length > max) {
    throw new CatalogError(`${label} are o lungime invalidă.`);
  }
  return trimmed;
}

function readBoolean(value: unknown, label: string): boolean {
  if (typeof value !== "boolean") throw new CatalogError(`${label} trebuie să fie da sau nu.`);
  return value;
}

function readPrice(value: unknown, label: string, max = 20_000): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > max) {
    throw new CatalogError(`${label}: preț invalid.`);
  }
  return value;
}

function readStock(value: unknown, label: string): StockStatus {
  if (value !== "in_shop" && value !== "order" && value !== "unavailable") {
    throw new CatalogError(`${label}: stoc invalid.`);
  }
  return value;
}

function readSlug(value: unknown, label: string): string {
  if (typeof value !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    throw new CatalogError(`${label}: slug invalid.`);
  }
  return value;
}

function readServiceId(value: unknown, label: string): ServiceId {
  if (typeof value !== "string" || !SERVICE_IDS.includes(value as ServiceId)) {
    throw new CatalogError(`${label}: serviciu necunoscut.`);
  }
  return value as ServiceId;
}

function readTier(value: unknown): TierId {
  if (typeof value !== "string" || !TIER_IDS.includes(value as TierId)) {
    throw new CatalogError("Palier necunoscut.");
  }
  return value as TierId;
}

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** Temp file plus rename so a crash cannot leave a half-written JSON file. */
async function writeJsonAtomic(filePath: string, value: unknown): Promise<void> {
  const temporary = path.join(
    path.dirname(filePath),
    `.${path.basename(filePath)}.${process.pid}.${Date.now()}.tmp`,
  );
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  const delays = [0, 40, 120, 300, 700];
  let lastError: unknown;
  for (const delay of delays) {
    if (delay > 0) await delayMs(delay);
    try {
      await rename(temporary, filePath);
      return;
    } catch (error) {
      lastError = error;
      const code = errorCode(error);
      if (code !== "EPERM" && code !== "EBUSY" && code !== "EEXIST") break;
    }
  }
  await unlink(temporary).catch(() => undefined);
  throw lastError instanceof Error ? lastError : new CatalogError("Nu am putut scrie fișierul.");
}

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function invalidateCatalog(): void {
  cacheGeneration += 1;
  modelsSlot = null;
  shopSlot = null;
}

async function readCached<T>(
  fileName: string,
  current: CacheSlot<T> | null,
  store: (slot: CacheSlot<T>) => void,
  parse: (raw: string) => T,
): Promise<T> {
  const filePath = dataFile(fileName);
  const fileStat = await stat(filePath);
  const generation = cacheGeneration;
  if (current && current.generation === generation && current.mtimeMs === fileStat.mtimeMs) {
    return current.value;
  }
  const value = parse(await readFile(filePath, "utf8"));
  if (cacheGeneration === generation) {
    store({ mtimeMs: fileStat.mtimeMs, generation, value });
  }
  return value;
}

function parseModel(row: unknown, index: number): PhoneModel {
  if (!isRecord(row)) throw new CatalogError(`Model invalid la poziția ${index}.`);
  const year = row.year;
  if (typeof year !== "number" || !Number.isInteger(year) || year < 2018 || year > 2030) {
    throw new CatalogError(`An invalid pentru modelul ${index}.`);
  }
  return {
    slug: readSlug(row.slug, `models[${index}].slug`),
    brand: readText(row.brand, `models[${index}].brand`, 2, 40),
    name: readText(row.name, `models[${index}].name`, 2, 80),
    year,
    tier: readTier(row.tier),
    techApiSlug: typeof row.techApiSlug === "string" ? row.techApiSlug : "",
  };
}

function parseModels(raw: string): PhoneModel[] {
  const data = parseJson(raw, "models.json");
  if (!Array.isArray(data)) throw new CatalogError("models.json trebuie să fie o listă.");
  return data.map((row, index) => parseModel(row, index));
}

function readService(row: unknown, index: number): ServiceDefinition {
  if (!isRecord(row)) throw new CatalogError(`Serviciu invalid la poziția ${index}.`);
  const id = readServiceId(row.id, `services[${index}].id`);
  const enabled = readBoolean(row.enabled, id);
  if (id === "diagnostic" && !enabled) {
    throw new CatalogError("Diagnosticul rămâne disponibil.");
  }
  return {
    id,
    name: readText(row.name, `${id}.name`, 2, 80),
    description: readText(row.description, `${id}.description`, 2, 240),
    enabled,
  };
}

function readServices(value: unknown): ServiceDefinition[] {
  if (!Array.isArray(value)) throw new CatalogError("Lista de servicii este invalidă.");
  const services = value.map((row, index) => readService(row, index));
  const ids = new Set(services.map((service) => service.id));
  if (ids.size !== SERVICE_IDS.length || SERVICE_IDS.some((id) => !ids.has(id))) {
    throw new CatalogError("Lista de servicii nu este completă.");
  }
  return services;
}

function readAccessory(row: unknown, index: number): AccessoryDefinition {
  if (!isRecord(row)) throw new CatalogError(`Accesoriu invalid la poziția ${index}.`);
  const id = row.id;
  if (typeof id !== "string" || !ACCESSORY_IDS.includes(id as AccessoryId)) {
    throw new CatalogError(`Accesoriu necunoscut la poziția ${index}.`);
  }
  return {
    id: id as AccessoryId,
    name: readText(row.name, `${id}.name`, 2, 80),
    description: readText(row.description, `${id}.description`, 2, 240),
    enabled: readBoolean(row.enabled, id),
    price: readPrice(row.price, id, 5_000),
  };
}

function readAccessories(value: unknown): AccessoryDefinition[] {
  if (!Array.isArray(value)) throw new CatalogError("Lista de accesorii este invalidă.");
  const accessories = value.map((row, index) => readAccessory(row, index));
  const ids = new Set(accessories.map((item) => item.id));
  if (ids.size !== ACCESSORY_IDS.length || ACCESSORY_IDS.some((id) => !ids.has(id))) {
    throw new CatalogError("Lista de accesorii nu este completă.");
  }
  return accessories;
}

function readCell(value: unknown, label: string): TierCell {
  if (!isRecord(value)) throw new CatalogError(`${label} este invalid.`);
  return {
    price: readPrice(value.price, label),
    stock: readStock(value.stock, label),
  };
}

function readTiers(value: unknown): ShopFile["tiers"] {
  if (!isRecord(value)) throw new CatalogError("Tabelul de paliere este invalid.");
  const tiers = {} as ShopFile["tiers"];
  for (const tierId of TIER_IDS) {
    const row = value[tierId];
    if (!isRecord(row)) throw new CatalogError(`Lipsește palierul ${tierId}.`);
    const cells = {} as Record<ServiceId, TierCell>;
    for (const serviceId of SERVICE_IDS) {
      cells[serviceId] = readCell(row[serviceId], `${tierId}.${serviceId}`);
    }
    tiers[tierId] = cells;
  }
  return tiers;
}

function readOverride(row: unknown, index: number): ServiceOverride {
  if (!isRecord(row)) throw new CatalogError(`Excepție invalidă la poziția ${index}.`);
  const modelSlug = readSlug(row.modelSlug, `overrides[${index}].modelSlug`);
  const serviceId = readServiceId(row.serviceId, `overrides[${index}].serviceId`);
  const override: ServiceOverride = { modelSlug, serviceId };
  if ("price" in row && row.price !== undefined) override.price = readPrice(row.price, modelSlug);
  if ("stock" in row && row.stock !== undefined) override.stock = readStock(row.stock, modelSlug);
  if ("enabled" in row && row.enabled !== undefined) {
    override.enabled = readBoolean(row.enabled, modelSlug);
  }
  if (override.price === undefined && override.stock === undefined && override.enabled === undefined) {
    throw new CatalogError(`Excepția ${modelSlug} / ${serviceId} nu schimbă nimic.`);
  }
  if (serviceId === "diagnostic" && override.enabled === false) {
    throw new CatalogError("Diagnosticul rămâne disponibil.");
  }
  return override;
}

function readOverrides(value: unknown): ServiceOverride[] {
  if (!Array.isArray(value)) throw new CatalogError("Lista de excepții este invalidă.");
  const seen = new Set<string>();
  return value.map((row, index) => {
    const override = readOverride(row, index);
    const key = `${override.modelSlug}\n${override.serviceId}`;
    if (seen.has(key)) {
      throw new CatalogError(`Excepție duplicată pentru ${override.modelSlug} / ${override.serviceId}.`);
    }
    seen.add(key);
    return override;
  });
}

export function validateShop(input: unknown): ShopFile {
  if (!isRecord(input)) throw new CatalogError("Catalogul de prețuri este invalid.");
  return {
    priceNote: readText(input.priceNote, "priceNote", 8, 200),
    services: readServices(input.services),
    accessories: readAccessories(input.accessories),
    tiers: readTiers(input.tiers),
    overrides: readOverrides(input.overrides),
  };
}

function parseShop(raw: string): ShopFile {
  return validateShop(parseJson(raw, "shop.json"));
}

async function readModels(): Promise<PhoneModel[]> {
  return readCached("models.json", modelsSlot, (slot) => {
    modelsSlot = slot;
  }, parseModels);
}

async function readShop(): Promise<ShopFile> {
  return readCached("shop.json", shopSlot, (slot) => {
    shopSlot = slot;
  }, parseShop);
}

export async function getModels(): Promise<PhoneModel[]> {
  const models = await readModels();
  return models.map((model) => ({ ...model }));
}

export async function getModel(slug: string): Promise<PhoneModel | null> {
  const key = slug.trim().toLowerCase();
  const model = (await readModels()).find((item) => item.slug === key);
  return model ? { ...model } : null;
}

export async function searchModels(query: string): Promise<PhoneModel[]> {
  const needle = fold(query);
  if (!needle) return [];
  const tokens = needle.split(" ");
  const compact = tokens.join("");
  const ranked: { model: PhoneModel; score: number }[] = [];
  for (const model of await readModels()) {
    const name = fold(model.name);
    const haystack = fold(`${model.brand} ${model.name} ${model.slug}`);
    const tokenHit = tokens.every((token) => haystack.includes(token));
    const compactHit = haystack.replace(/ /g, "").includes(compact);
    if (!tokenHit && !compactHit) continue;
    let score = 0;
    if (name === needle) score += 100;
    else if (name.startsWith(needle)) score += 60;
    else if (haystack.startsWith(needle)) score += 40;
    if (name.includes(needle)) score += 20;
    score += (model.year - 2018) * 0.35;
    score -= name.length / 100;
    ranked.push({ model, score });
  }
  ranked.sort(
    (left, right) =>
      right.score - left.score || left.model.name.localeCompare(right.model.name, "ro"),
  );
  return ranked.map((entry) => ({ ...entry.model }));
}

export async function getShop(): Promise<ShopFile> {
  return structuredClone(await readShop());
}

export async function getServices(): Promise<ServiceDefinition[]> {
  return (await readShop()).services.map((service) => ({ ...service }));
}

export async function getAccessories(): Promise<AccessoryDefinition[]> {
  return (await readShop()).accessories.map((item) => ({ ...item }));
}

export async function resolveQuote(model: PhoneModel): Promise<Quote> {
  const shop = await readShop();
  const tier = shop.tiers[model.tier] ?? shop.tiers.generic;
  const services = shop.services.map((service) => {
    const base = tier[service.id];
    const override = shop.overrides.find(
      (row) => row.modelSlug === model.slug && row.serviceId === service.id,
    );
    let price = base.price;
    let stock = base.stock;
    let enabled = service.enabled;
    if (override) {
      if (override.price !== undefined) price = override.price;
      if (override.stock !== undefined) stock = override.stock;
      if (override.enabled !== undefined) enabled = service.enabled && override.enabled;
    }
    if (service.id === "diagnostic") {
      enabled = true;
      if (stock === "unavailable") stock = "in_shop";
    }
    return {
      id: service.id,
      name: service.name,
      description: service.description,
      price,
      stock,
      stockLabel: STOCK_LABELS[stock],
      leadTime: LEAD_TIME_LABELS[stock],
      enabled,
      overridden: override !== undefined,
    };
  });
  return {
    model: { ...model },
    priceNote: shop.priceNote,
    services,
  };
}

export function validateRepairRequest(input: unknown): RepairRequestInput {
  if (!isRecord(input)) throw new CatalogError("Cererea este invalidă.");
  const phone = readText(input.phone, "Telefon", 8, 24);
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15 || !/^\+?[0-9][0-9\s().-]*$/.test(phone)) {
    throw new CatalogError("Telefon invalid.");
  }
  const message =
    input.message === undefined || input.message === null || input.message === ""
      ? ""
      : readText(input.message, "Mesaj", 0, 1000);
  return {
    name: readText(input.name, "Nume", 2, 80),
    phone,
    model: readText(input.model, "Model", 1, 120),
    defect: readText(input.defect, "Defect", 2, 300),
    interval: readText(input.interval, "Interval", 2, 80),
    message,
  };
}

function parseRequest(row: unknown, index: number): RepairRequest {
  if (!isRecord(row)) throw new CatalogError(`Cerere invalidă la poziția ${index}.`);
  const fields = validateRepairRequest(row);
  const id = readText(row.id, "id", 8, 80);
  const createdAt = readText(row.createdAt, "createdAt", 10, 40);
  return { id, createdAt, ...fields };
}

export async function getRequests(): Promise<RepairRequest[]> {
  let raw: string;
  try {
    raw = await readFile(dataFile("requests.json"), "utf8");
  } catch (error) {
    if (errorCode(error) === "ENOENT") return [];
    throw error;
  }
  const data = parseJson(raw, "requests.json");
  if (!Array.isArray(data)) throw new CatalogError("requests.json trebuie să fie o listă.");
  return data.map((row, index) => parseRequest(row, index));
}

export async function saveShop(input: unknown): Promise<ShopFile> {
  const shop = validateShop(input);
  const known = new Set((await readModels()).map((model) => model.slug));
  for (const override of shop.overrides) {
    if (!known.has(override.modelSlug)) {
      throw new CatalogError(`Model necunoscut: ${override.modelSlug}`);
    }
  }
  await enqueueWrite(async () => {
    await writeJsonAtomic(dataFile("shop.json"), shop);
    invalidateCatalog();
  });
  return shop;
}

export async function appendRepairRequest(input: unknown): Promise<RepairRequest> {
  const fields = validateRepairRequest(input);
  const record: RepairRequest = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    ...fields,
  };
  await enqueueWrite(async () => {
    const current = await getRequests();
    current.push(record);
    await writeJsonAtomic(dataFile("requests.json"), current);
  });
  return record;
}
