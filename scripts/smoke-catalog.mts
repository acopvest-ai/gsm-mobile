/**
 * Loads the catalog from disk, quotes iPhone 13 and a Redmi, and checks
 * that a shop write shows up without restarting the process.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chdir } from "node:process";
import { fileURLToPath } from "node:url";
import {
  CatalogError,
  LEAD_TIME_LABELS,
  MODEL_DATA_CREDIT,
  PRICE_NOTE,
  STOCK_LABELS,
  appendRepairRequest,
  getRequests,
  getShop,
  resolveQuote,
  saveShop,
  searchModels,
} from "../lib/catalog.ts";

chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const iphoneHits = await searchModels("iPhone 13");
const iphone = iphoneHits.find((model) => model.slug === "iphone-13");
assert(iphone, "iPhone 13 was not found");
assert(iphoneHits[0]?.slug === "iphone-13", "iPhone 13 should rank first");

const iphoneQuote = await resolveQuote(iphone);
const iphoneLines = Object.fromEntries(iphoneQuote.services.map((line) => [line.id, line]));
assert(iphoneLines.display?.overridden === true && iphoneLines.display.price === 499, "display override");
assert(iphoneLines.display.stockLabel === "În stoc", "display stock label");
assert(iphoneLines.baterie?.overridden === false && iphoneLines.baterie.price === 199, "battery uses the tier");
assert(
  iphoneLines["port-incarcare"]?.stock === "order" &&
    iphoneLines["port-incarcare"].leadTime === "1–2 zile lucrătoare",
  "port lead time",
);
assert(iphoneLines["sticla-spate"]?.enabled === false, "back glass removed for iPhone 13");
assert(iphoneLines.diagnostic?.enabled === true && iphoneLines.diagnostic.stock === "in_shop", "diagnostic");
assert(MODEL_DATA_CREDIT === "Date despre modele: TechAPI, licență CC-BY-SA 4.0", "credit");
assert(iphoneQuote.priceNote === PRICE_NOTE, "price note");
assert(STOCK_LABELS.order === "Se comandă" && LEAD_TIME_LABELS.in_shop.startsWith("Ridicare"), "labels");

const redmiHits = await searchModels("Redmi Note");
const redmi = redmiHits.find((model) => model.brand === "Xiaomi") ?? redmiHits[0];
assert(redmi, "no Redmi or Xiaomi model");
const redmiQuote = await resolveQuote(redmi);
assert(redmiQuote.services.some((line) => line.enabled && line.price > 0), "redmi quote has a price");
assert(
  redmiQuote.services.some((line) => line.stock === "in_shop") &&
    redmiQuote.services.some((line) => line.stock === "order"),
  "redmi quote mixes stock",
);
assert(redmiQuote.services.find((line) => line.id === "diagnostic")?.enabled === true, "redmi diagnostic");

const shopBefore = await getShop();
const edited = structuredClone(shopBefore);
const displayOverride = edited.overrides.find(
  (row) => row.modelSlug === "iphone-13" && row.serviceId === "display",
);
assert(displayOverride, "missing iPhone 13 display override");
displayOverride.price = 510;
await saveShop(edited);
const seen = await getShop();
assert(
  seen.overrides.find((row) => row.modelSlug === "iphone-13" && row.serviceId === "display")?.price === 510,
  "shop write was not visible",
);
await saveShop(shopBefore);

const requestsPath = path.join(process.cwd(), "data", "requests.json");
const requestsBefore = await readFile(requestsPath, "utf8");
try {
  const created = await appendRepairRequest({
    name: "Test Volber",
    phone: "0722000000",
    model: redmi.name,
    defect: "Display spart",
    interval: "10:00-12:00",
    message: "",
  });
  const list = await getRequests();
  assert(list.some((row) => row.id === created.id), "request was not appended");
  let rejected = false;
  try {
    await saveShop({ ...shopBefore, services: [] });
  } catch (error) {
    rejected = error instanceof CatalogError;
  }
  assert(rejected, "invalid shop was accepted");
} finally {
  await writeFile(requestsPath, requestsBefore.endsWith("\n") ? requestsBefore : `${requestsBefore}\n`);
}

console.log(
  JSON.stringify(
    {
      iphone: { slug: iphone.slug, tier: iphone.tier, services: iphoneQuote.services },
      redmi: {
        slug: redmi.slug,
        name: redmi.name,
        brand: redmi.brand,
        tier: redmi.tier,
        services: redmiQuote.services,
      },
    },
    null,
    2,
  ),
);
