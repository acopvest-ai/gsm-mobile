/**
 * Builds data/models.json from the TechAPI smartphone index.
 * Collapses storage, RAM, and region duplicates into one marketing model
 * per phone a Bucharest shop would quote. Runtime never calls TechAPI.
 * If the download fails, writes a hand-built fallback so the file still exists.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const INDEX_URL = "https://gettechapi.github.io/TechAPI/v1/smartphones/index.json";
const MIN_YEAR = 2018;
const MAX_MODELS = 400;

/** A Romanian counter sees every brand, not a Samsung-only list. */
const BRAND_CAP = {
  Apple: 40,
  Samsung: 70,
  Xiaomi: 36,
  Poco: 22,
  Huawei: 18,
  Honor: 18,
  Google: 16,
  OnePlus: 16,
  Oppo: 18,
  Realme: 18,
  Motorola: 18,
  Nokia: 12,
  Nothing: 12,
};
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_PATH = path.join(ROOT, "data", "models.json");
const YEAR_CACHE = path.join(os.tmpdir(), "gsm-volber-techapi-years.json");

/** Substrings that mark a third-party dump row, not a separate phone. */
const DUMP_MARKERS = [
  "aitoolbuzz",
  "allphones",
  "gsmarena",
  "beridzeg",
  "sady36",
  "scrapegsma",
  "phonedb",
  "kimovil",
  "devicespecifications",
  "phonearena",
];

const BRAND_FROM_PREFIX = {
  apple: "Apple",
  samsung: "Samsung",
  xiaomi: "Xiaomi",
  redmi: "Xiaomi",
  poco: "Poco",
  huawei: "Huawei",
  honor: "Honor",
  google: "Google",
  oneplus: "OnePlus",
  oppo: "Oppo",
  realme: "Realme",
  motorola: "Motorola",
  nokia: "Nokia",
  nothing: "Nothing",
};

const BRAND_ORDER = [
  "Apple",
  "Samsung",
  "Xiaomi",
  "Poco",
  "Huawei",
  "Honor",
  "Google",
  "OnePlus",
  "Oppo",
  "Realme",
  "Motorola",
  "Nokia",
  "Nothing",
];

const TIER_IDS = new Set([
  "apple-standard",
  "apple-pro",
  "apple-pro-max",
  "samsung-a",
  "samsung-s",
  "samsung-fold",
  "xiaomi-mid",
  "xiaomi-flagship",
  "generic",
]);

/**
 * 4G/5G stays in the name only for Redmi and Poco, where it is often a
 * different part. Other brands treat it as the same marketing model.
 */
const STRIP_NETWORK = new Set([
  "Apple",
  "Samsung",
  "Google",
  "Nothing",
  "OnePlus",
  "Huawei",
  "Honor",
  "Oppo",
  "Realme",
  "Motorola",
  "Nokia",
]);

const DROP_TOKENS = new Set(
  `
  jp ca mx cn us na eu uk gb kr tw hk sg au nz br ru ae sa za tr pl de fr it es pt nl
  ro hu bg gr cz sk ua il th vn id my ph ar cl co pe ve eg ng ke ma pk bd lk np mm kh
  la mn kz uz ge am az by rs ba hr si mk al cy mt lu is qa kw bh om iq pk mea emea
  japan canada mexico china chinese usa america american europe european india indian
  korea korean brazil russia germany france italy spain poland australia austria
  belgium netherlands sweden norway denmark finland switzerland ireland portugal
  turkey ukraine taiwan hong kong singapore malaysia indonesia vietnam thailand
  philippines argentina chile colombia egypt morocco israel hungary greece czech
  slovakia croatia serbia bulgaria estonia latvia lithuania slovenia cyprus malta
  luxembourg iceland arabia emirates saudi africa latam latin asia asian worldwide
  intl international global unlocked factory premium standard edition version new
  dual single sim sims td fd lte wcdma hspa cdma gsm uw nfc wifi wi fi ds ss nr
  ram rom gb tb black white blue green gold silver purple red pink gray grey
  midnight starlight graphite sierra alpine space yellow coral cream lavender
  violet orange bronze titanium natural desert ultramarine teal mint navy phantom
  mystic awesome prism cloud beige brown copper graphite phantom white black
  product charcoal ivory frost sky ocean lemon lilac mauve sand stone olive
  burgundy champagne rose cosmos cosmic aurora ice pine lemon graphite
  vodafone orange verizon docomo softbank kddi bouygues att tmobile o2
  gen generation 1st 2nd 3rd 4th
  apac emea mea latam sea gcc cis top youth nacho with in taos corby prime series
  `
    .split(/\s+/)
    .filter(Boolean),
);

const TOKEN_CASE = new Map(
  Object.entries({
    iphone: "iPhone",
    galaxy: "Galaxy",
    note: "Note",
    fold: "Fold",
    flip: "Flip",
    pixel: "Pixel",
    nord: "Nord",
    reno: "Reno",
    mate: "Mate",
    nova: "Nova",
    magic: "Magic",
    edge: "Edge",
    moto: "Moto",
    poco: "Poco",
    redmi: "Redmi",
    xiaomi: "Xiaomi",
    honor: "Honor",
    huawei: "Huawei",
    oppo: "Oppo",
    realme: "Realme",
    nokia: "Nokia",
    nothing: "Nothing",
    oneplus: "OnePlus",
    phone: "Phone",
    xcover: "XCover",
    pura: "Pura",
    find: "Find",
    enjoy: "Enjoy",
    play: "Play",
    ultra: "Ultra",
    plus: "Plus",
    pro: "Pro",
    mini: "mini",
    lite: "Lite",
    fe: "FE",
    neo: "Neo",
    fusion: "Fusion",
    power: "Power",
    core: "Core",
    prime: "Prime",
    zoom: "Zoom",
    air: "Air",
    se: "SE",
    xs: "XS",
    xr: "XR",
    max: "Max",
    gt: "GT",
    "5g": "5G",
    "4g": "4G",
    xl: "XL",
    proplus: "Pro+",
  }),
);

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\+/g, " plus ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function tierFor(brand, name) {
  if (brand === "Apple") {
    if (/pro max/i.test(name)) return "apple-pro-max";
    if (/\bpro\b/i.test(name)) return "apple-pro";
    return "apple-standard";
  }
  if (brand === "Samsung") {
    if (/\b(fold|flip)\b/i.test(name)) return "samsung-fold";
    if (/\bnote\b/i.test(name) || /\bs\d{1,2}(?:e|fe)?\b/i.test(name)) return "samsung-s";
    return "samsung-a";
  }
  if (brand === "Xiaomi" || brand === "Poco") {
    if (brand === "Poco" && /\bf\d/i.test(name)) return "xiaomi-flagship";
    if (/\b(ultra|mix)\b/i.test(name) || /pro\+/i.test(name)) return "xiaomi-flagship";
    if (/^(mi|xiaomi)\s+\d/i.test(name) || /^redmi\s+k\d/i.test(name)) return "xiaomi-flagship";
    return "xiaomi-mid";
  }
  return "generic";
}

function brandOf(row) {
  const slug = row.slug.toLowerCase();
  const name = row.name.toLowerCase();
  if (slug.startsWith("poco-") || slug.includes("-poco-") || name.startsWith("poco")) return "Poco";
  return BRAND_FROM_PREFIX[slug.split("-")[0]] ?? null;
}

function isDump(slug) {
  const haystack = slug.toLowerCase();
  return DUMP_MARKERS.some((marker) => haystack.includes(marker));
}

function recaseToken(token) {
  const key = token.toLowerCase();
  if (TOKEN_CASE.has(key)) return TOKEN_CASE.get(key);
  if (/^\d+a$/i.test(token)) return `${token.slice(0, -1)}a`;
  if (/^\d+i$/i.test(token)) return `${token.slice(0, -1)}i`;
  if (/^\d+[tsc]$/i.test(token)) return token.slice(0, -1) + token.slice(-1).toUpperCase();
  if (/^\d/.test(token)) return token;
  if (/^[a-z]\d{1,3}[a-z]?$/i.test(token)) {
    return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
  }
  return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
}

/** Region tags, dump codenames, and carrier codes that are not the phone's name. */
function isJunkToken(token) {
  const key = token.toLowerCase();
  if (DROP_TOKENS.has(key)) return true;
  if (/^(?:19|20)\d{2}$/.test(key)) return true;
  if (/^(?:apac|emea|top|nacho|taos|with|youth|reloaded|india|sc|scg)$/.test(key)) return true;
  if (/^[a-z]{1,4}\d{3,}[a-z0-9]*$/i.test(key)) return true;
  if (/^\d{5,}[a-z0-9]*$/i.test(key)) return true;
  if (/^[a-z]{2,}\d[a-z0-9]+$/i.test(key) && !/^[cmfx]\d{1,2}[a-z]?$/i.test(key)) return true;
  return false;
}

function stripNoise(raw, keepNetwork) {
  let text = raw.normalize("NFKC").replace(/\u00a0/g, " ");
  text = text.replace(/nothing\s+phone\s*\(?\s*([1-4]a?)\s*\)?/gi, "Nothing Phone ($1)");
  text = text.replace(/\(([^)]*)\)/g, (_, inner) => {
    const token = String(inner).trim();
    if (/^(?:19|20)\d{2}$/.test(token)) return ` ${token} `;
    if (/^[1-4]a?$/i.test(token)) return ` ${token} `;
    return " ";
  });
  text = text
    .replace(/\b\d+\s*gb\s*ram\s*\+\s*\d+\s*(?:gb|tb)\b/gi, " ")
    .replace(/\b\d+\s*gb\s*\+\s*\d+\s*(?:gb|tb)\b/gi, " ")
    .replace(/\b\d+\s*\/\s*\d+\s*(?:gb|tb)?\b/gi, " ")
    .replace(/\b\d+(?:\.\d+)?\s*(?:gb|tb)\b/gi, " ")
    .replace(/\bram\b/gi, " ")
    .replace(/\b(?:sm|sch|sgh|xt|cph|rmx)[- ]?[a-z0-9]{3,}\b/gi, " ")
    .replace(/\b[a-z]{2,}-\d{2,}[a-z0-9]*\b/gi, " ")
    .replace(/\b[a-z]{2,}\d{3,}[a-z0-9]*\b/gi, " ")
    .replace(/\b[a-z]\d{4,}[a-z]?\b/gi, " ")
    .replace(/\b(?:dual|single)[\s-]?sims?\b/gi, " ")
    .replace(/\btd[\s-]?lte\b/gi, " ")
    .replace(/\bfd[\s-]?lte\b/gi, " ")
    .replace(/\blte\b/gi, " ")
    .replace(/\b(?:wcdma|hspa\+?|cdma|ev-?do|nfc|uw)\b/gi, " ");
  text = text.replace(/pro\s*\+/gi, " PROPLUS ");
  text = text.replace(/(\d)\s*\+/g, "$1 Plus");
  text = text.replace(/\+/g, " ");
  if (keepNetwork) {
    text = text.replace(/\b5g\b/gi, " 5G ").replace(/\b4g\b/gi, " 4G ");
  } else {
    text = text.replace(/\b[45]g\b/gi, " ");
  }
  const tokens = text
    .split(/[^A-Za-z0-9.]+/)
    .filter((token) => token && token !== ".")
    .filter((token) => !isJunkToken(token))
    .map((token) => (token.toLowerCase() === "proplus" ? "Pro+" : recaseToken(token)));
  return tokens.join(" ").replace(/\s+/g, " ").trim();
}

function appleName(raw, slug) {
  const blob = `${raw} ${slug}`.toLowerCase();
  if (/iphone-se\b|iphone\s+se\b/.test(blob)) {
    if (/2022|3rd|se-3/.test(blob)) return "iPhone SE (2022)";
    if (/2020|2nd|se-2/.test(blob)) return "iPhone SE (2020)";
    return "iPhone SE (2016)";
  }
  if (/iphone\s*16e\b|iphone-16e\b/.test(blob)) return "iPhone 16e";
  const match = raw.match(
    /iPhone\s+(Air|XS Max|XS|XR|X|\d+e|\d+)(\s+mini|\s+Pro Max|\s+Pro|\s+Plus)?/i,
  );
  if (!match) return null;
  let model = match[1].replace(/\s+/g, " ").trim();
  if (/^xs max$/i.test(model)) model = "XS Max";
  else if (/^xs$/i.test(model)) model = "XS";
  else if (/^xr$/i.test(model)) model = "XR";
  else if (/^x$/i.test(model)) model = "X";
  else if (/^air$/i.test(model)) model = "Air";
  else if (/^\d+e$/i.test(model)) model = model.toLowerCase();
  else model = model.replace(/\s+/g, "");
  const tail = match[2] || "";
  let suffix = "";
  if (/pro max/i.test(tail)) suffix = " Pro Max";
  else if (/\bpro\b/i.test(tail)) suffix = " Pro";
  else if (/plus/i.test(tail)) suffix = " Plus";
  else if (/mini/i.test(tail)) suffix = " mini";
  return `iPhone ${model}${suffix}`;
}

function nothingName(raw) {
  if (/\bcmf\b/i.test(raw)) {
    const cmf = raw.match(/phone\s*\(?\s*([12])\s*\)?\s*(pro|plus)?/i);
    if (!cmf) return null;
    const suffix = cmf[2] ? ` ${cmf[2][0].toUpperCase()}${cmf[2].slice(1).toLowerCase()}` : "";
    return `Nothing CMF Phone ${cmf[1]}${suffix}`;
  }
  const match = raw.match(/phone\s*\(?\s*([1-4]a?)\s*\)?(?:\s+(plus|pro)\b)?/i);
  if (!match) return null;
  let name = `Nothing Phone (${match[1].toLowerCase()})`;
  if (/^plus$/i.test(match[2] || "")) name += " Plus";
  if (/^pro$/i.test(match[2] || "")) name += " Pro";
  return name;
}

function genericName(brand, raw) {
  const keepNetwork = !STRIP_NETWORK.has(brand);
  let name = stripNoise(raw, keepNetwork);
  if (!name) return null;
  name = name
    .replace(/\b(iPhone|Galaxy|Note|Fold|Flip|Pixel|Nord|Reno|Mate|Nova|Magic|Edge|Moto|Poco|Redmi|Honor|Huawei|Oppo|Realme|Nokia|Nothing|OnePlus|Phone|XCover|Pura|Find)\s*(\d)/gi, "$1 $2")
    .replace(/\bZ\s*(Fold|Flip)\b/gi, "Z $1")
    .replace(/\s+/g, " ")
    .trim();
  name = name.replace(new RegExp(`^${brand}\\s+`, "i"), "");
  if (brand === "Samsung") name = name.replace(/^Samsung\s+/i, "");
  if (brand === "Xiaomi") name = name.replace(/^Xiaomi\s+/i, "");

  if (brand === "Samsung") {
    if (!/^Galaxy\b/.test(name)) return null;
    if (/\b(Tab|Watch|Buds|Book|Fit|Ring)\b/.test(name)) return null;
    return name;
  }
  if (brand === "Xiaomi") {
    if (/^Poco\b/i.test(name)) return null;
    if (!/^(Redmi|Mi|Xiaomi)\b/.test(name)) return null;
    if (/^(?:Mi|Xiaomi)\b/.test(name)) name = name.replace(/\s+[45]G$/, "");
    return name;
  }
  if (brand === "Poco") {
    name = name.replace(/^Poco\s+/i, "");
    if (!name) return null;
    name = `Poco ${name}`.replace(/\s+/g, " ").trim();
    if (/^Poco [FX]\d/i.test(name)) name = name.replace(/\s+[45]G$/, "");
    return name;
  }
  if (brand === "Google") {
    if (!/^Pixel\b/.test(name)) return null;
    if (/\b(Tablet|Watch|Buds)\b/.test(name)) return null;
    return name;
  }
  if (/\b(Watch|Buds|Tablet|Tab|Pad|Book|Band|Laptop)\b/i.test(name)) return null;
  if (!new RegExp(`^${brand}\\b`, "i").test(name)) name = `${brand} ${name}`;
  return name.replace(/\s+/g, " ").trim();
}

function marketingName(brand, row) {
  if (brand === "Apple") return appleName(row.name, row.slug);
  if (brand === "Nothing") return nothingName(row.name);
  return genericName(brand, row.name);
}

/** Marketing names a shop can quote. Anything else is still a region or code variant. */
function isShopName(brand, name) {
  const patterns = {
    Apple: /^iPhone (?:SE \((?:2020|2022)\)|XS Max|XS|XR|Air|16e|17e|1[1-8](?: mini| Plus| Pro Max| Pro)?)$/,
    Samsung:
      /^Galaxy (?:Z (?:Fold|Flip)(?: \d+)?(?: Ultra)?|Note (?:[89]|10|20)(?: Ultra| Plus| Lite)?|S(?:[89]|[12]\d)e?(?: FE| Plus| Ultra| Lite)?|A\d{2}[a-z]?(?: Core)?)$/,
    Xiaomi:
      /^(?:Redmi Note \d{1,2}S?(?: Pro\+| Pro)?(?: 5G| 4G)?|Redmi (?:K\d{2}(?: Pro| Ultra)?|\d{1,2}[CS]?|A\d)(?: 5G| 4G)?|Xiaomi \d{2}T?(?: Pro| Ultra| Lite)?(?: 5G| 4G)?|Mi \d{1,2}(?:T|i|S)?(?: Lite| Pro| Ultra| Zoom)?(?: 5G| 4G)?)$/,
    Poco: /^Poco [CFMX]\d{1,2}(?: Pro| GT| Neo)?(?: 5G| 4G)?$/,
    Google: /^Pixel (?:Fold|\d+a?(?: Pro(?: XL)?| XL)?)$/,
    Nothing: /^Nothing (?:Phone \([1-4]a?\)(?: Plus| Pro)?|CMF Phone [12](?: Pro)?)$/,
    Honor: /^Honor (?:Magic \d+(?: Pro| Lite)?|X\d+[a-z]?(?: Plus| Pro)?|\d{2,3}(?: Pro| Lite| Plus)?)$/,
    Motorola:
      /^Motorola (?:Edge(?: \d{2})?(?: Fusion| Neo| Pro| Ultra| Plus)?|Razr(?: \d{2,4})?(?: Ultra| Plus)?|Moto G\d{2}(?: Power| Plus| Play)?)$/,
    OnePlus: /^OnePlus (?:Nord N[123]\d|Nord(?: CE [2-5]T?| [2-6]T?)?(?: Lite| Pro)?|\d{1,2}(?:R|T)?(?: Pro)?)$/,
    Oppo: /^Oppo (?:Reno \d{1,2}(?: Pro\+| Pro| F| Z)?(?: 5G| 4G)?|Find X\d(?: Pro| Ultra| Lite)?|A\d{2}[a-z]?(?: 5G| 4G)?)$/,
    Realme:
      /^Realme (?:GT(?: \d+)?(?: Pro| Neo| Master)?(?: 5G| 4G)?|Note \d{1,2}(?: Pro\+| Pro)?(?: 5G| 4G)?|\d{1,2}(?: Pro\+| Pro)?(?: 5G| 4G)?|C\d{2}(?: 5G| 4G)?|Narzo \d{2}(?: Pro)?(?: 5G| 4G)?)$/,
    Huawei:
      /^Huawei (?:Pura \d{2}(?: Pro| Ultra)?|P\d{2}(?: Pro| Lite| Plus)?|Mate \d{2}(?: Pro| Lite)?|Nova \d{1,2}[a-z]?(?: Pro| Lite|i)?|Y\d{2}[a-z]?(?: Pro)?)$/,
    Nokia: /^Nokia (?:G\d{2}|X\d{2}|XR20|C\d{2}|[5-9](?:\.\d)?)$/,
  };
  return patterns[brand]?.test(name) ?? false;
}

function acceptName(brand, name) {
  if (!name || name.length > 48) return false;
  if (/\b(gb|tb|lte|sim|ram)\b/i.test(name)) return false;
  return isShopName(brand, name);
}

function guessYear(brand, name) {
  if (brand === "Apple") {
    if (/SE \(2016\)/.test(name)) return 2016;
    if (/SE \(2020\)/.test(name)) return 2020;
    if (/SE \(2022\)/.test(name)) return 2022;
    if (/\bXS\b|\bXR\b/.test(name)) return 2018;
    if (/\biPhone X\b/.test(name)) return 2017;
    if (/16e/.test(name) || /\bAir\b/.test(name)) return 2025;
    const generation = name.match(/iPhone (\d+)/);
    if (!generation) return null;
    const year = {
      6: 2014,
      7: 2015,
      8: 2017,
      11: 2019,
      12: 2020,
      13: 2021,
      14: 2022,
      15: 2023,
      16: 2024,
      17: 2025,
      18: 2026,
    }[Number(generation[1])];
    return year ?? null;
  }
  if (brand === "Samsung") {
    const series = name.match(/\bS(\d{1,2})\b/);
    if (series) {
      const year = { 8: 2017, 9: 2018, 10: 2019, 20: 2020, 21: 2021, 22: 2022, 23: 2023, 24: 2024, 25: 2025, 26: 2026 }[
        Number(series[1])
      ];
      return year ?? null;
    }
    const note = name.match(/\bNote\s+(\d+)/);
    if (note) {
      const year = { 8: 2017, 9: 2018, 10: 2019, 20: 2020 }[Number(note[1])];
      return year ?? null;
    }
    const fold = name.match(/\bFold(?:\s+(\d+))?/);
    if (fold) return fold[1] ? 2018 + Number(fold[1]) : 2019;
    const flip = name.match(/\bFlip(?:\s+(\d+))?/);
    if (flip) return flip[1] ? 2018 + Number(flip[1]) : 2020;
  }
  return null;
}

function guessLooseYear(brand, name) {
  const note = name.match(/^Redmi Note (\d+)/);
  if (note) {
    const generation = Number(note[1]);
    if (generation >= 8 && generation <= 15) return 2011 + generation;
  }
  const pixel = name.match(/^Pixel (\d+)/);
  if (pixel) {
    return (
      { 3: 2018, 4: 2019, 5: 2020, 6: 2021, 7: 2022, 8: 2023, 9: 2024, 10: 2025, 11: 2026 }[
        Number(pixel[1])
      ] ?? null
    );
  }
  const poco = name.match(/^Poco [FX](\d+)/);
  if (poco) {
    return { 1: 2018, 2: 2020, 3: 2021, 4: 2022, 5: 2023, 6: 2024, 7: 2025, 8: 2026 }[Number(poco[1])] ?? null;
  }
  if (brand === "Samsung" && /^Galaxy A\d{2}/.test(name)) return 2021;
  return null;
}

function lineScore(model) {
  const name = model.name;
  if (model.brand === "Samsung") {
    if (/Galaxy (?:S\d|Z |Note )/.test(name)) return 4;
    if (/Galaxy A[1357]\d/.test(name)) return 3;
    return 1;
  }
  if (model.brand === "Xiaomi") return /^Redmi Note\b|^Xiaomi\b/.test(name) ? 3 : 1;
  if (model.brand === "Poco") return /^Poco [FX]/.test(name) ? 3 : 1;
  if (model.brand === "Oppo") return /Reno|Find/.test(name) ? 2 : 1;
  if (model.brand === "Motorola") return /Edge|Razr/.test(name) ? 2 : 1;
  return 1;
}

/** Kept even when a brand cap would otherwise drop them. The quote smoke test depends on these. */
const ANCHOR_NAMES = new Set(["iPhone 13", "Galaxy A54", "Galaxy S24", "Pixel 8"]);

function pickSpread(list, cap) {
  const buckets = new Map();
  for (const model of list) {
    const bucket = buckets.get(model.year) ?? [];
    bucket.push(model);
    buckets.set(model.year, bucket);
  }
  for (const bucket of buckets.values()) {
    bucket.sort((left, right) => {
      const score = lineScore(right) - lineScore(left);
      if (score !== 0) return score;
      const words = left.name.split(" ").length - right.name.split(" ").length;
      if (words !== 0) return words;
      return right.name.localeCompare(left.name, "en");
    });
  }
  const years = [...buckets.keys()].sort((left, right) => right - left);
  const picked = [];
  let round = 0;
  while (picked.length < cap) {
    let added = false;
    for (const year of years) {
      const model = buckets.get(year)[round];
      if (!model) continue;
      picked.push(model);
      added = true;
      if (picked.length >= cap) break;
    }
    if (!added) break;
    round += 1;
  }
  return picked;
}

async function downloadIndex() {
  const response = await fetch(INDEX_URL, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`TechAPI index HTTP ${response.status}`);
  const body = await response.json();
  if (!body || !Array.isArray(body.results)) throw new Error("TechAPI index has no results array");
  return body.results;
}

async function loadYearCache() {
  try {
    const parsed = JSON.parse(await readFile(YEAR_CACHE, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function releaseYear(slug, cache) {
  if (Object.prototype.hasOwnProperty.call(cache, slug)) return cache[slug];
  const url = `https://gettechapi.github.io/TechAPI/v1/smartphones/${encodeURIComponent(slug)}`;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      if (response.status === 404) {
        cache[slug] = null;
        return null;
      }
      if (!response.ok) throw new Error(String(response.status));
      const body = await response.json();
      const date = body && typeof body.release_date === "string" ? body.release_date : "";
      const year = /^\d{4}/.test(date) ? Number(date.slice(0, 4)) : null;
      cache[slug] = year;
      return year;
    } catch {
      if (attempt === 2) return null;
      await new Promise((resolve) => setTimeout(resolve, 200 * (attempt + 1)));
    }
  }
  return null;
}

async function mapPool(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function run() {
    for (;;) {
      const index = cursor;
      cursor += 1;
      if (index >= items.length) return;
      results[index] = await worker(items[index], index);
    }
  }
  const workers = Math.min(limit, items.length);
  await Promise.all(Array.from({ length: workers }, () => run()));
  return results;
}

function shortestSlug(slugs) {
  return [...slugs].sort((left, right) => left.length - right.length || left.localeCompare(right))[0];
}

function collapse(rows) {
  const groups = new Map();
  for (const row of rows) {
    if (!row || typeof row.slug !== "string" || typeof row.name !== "string") continue;
    if (isDump(row.slug)) continue;
    const brand = brandOf(row);
    if (!brand) continue;
    const name = marketingName(brand, row);
    if (!acceptName(brand, name)) continue;
    const key = `${brand}\n${name.toLowerCase()}`;
    let group = groups.get(key);
    if (!group) {
      group = { brand, name, slugs: [] };
      groups.set(key, group);
    }
    group.slugs.push(row.slug);
  }
  return [...groups.values()];
}

async function buildModels(rows) {
  const groups = collapse(rows);
  console.log(`Collapsed to ${groups.length} marketing names before the year filter.`);
  const cache = await loadYearCache();
  let fetched = 0;
  const dated = await mapPool(groups, 16, async (group, index) => {
    const techApiSlug = shortestSlug(group.slugs);
    const guessed = guessYear(group.brand, group.name);
    let year = guessed;
    // Apple and Galaxy S / Note / Z years are known. Everything else needs the record.
    if (year === null) {
      year = await releaseYear(techApiSlug, cache);
      fetched += 1;
    }
    if (year === null) year = guessLooseYear(group.brand, group.name);
    if (index > 0 && index % 100 === 0) {
      console.log(`Checked release years ${index}/${groups.length}`);
    }
    return { ...group, techApiSlug, year };
  });
  console.log(`Release-year lookups: ${fetched}`);
  await writeFile(YEAR_CACHE, JSON.stringify(cache));

  let models = dated
    .filter((group) => typeof group.year === "number" && group.year >= MIN_YEAR && group.year <= 2026)
    .map((group) => ({
      brand: group.brand,
      name: group.name,
      year: group.year,
      tier: tierFor(group.brand, group.name),
      techApiSlug: group.techApiSlug,
    }));

  const kept = [];
  for (const brand of BRAND_ORDER) {
    const rows = models.filter((model) => model.brand === brand);
    const cap = BRAND_CAP[brand] ?? 12;
    const anchors = rows.filter((model) => ANCHOR_NAMES.has(model.name));
    const rest = rows.filter((model) => !ANCHOR_NAMES.has(model.name));
    const room = Math.max(0, cap - anchors.length);
    kept.push(...anchors, ...(rest.length <= room ? rest : pickSpread(rest, room)));
  }
  models = kept;

  const used = new Set();
  for (const model of models) {
    let slug = slugify(model.name);
    if (used.has(slug)) slug = slugify(`${model.brand} ${model.name}`);
    if (used.has(slug)) slug = `${slug}-2`;
    used.add(slug);
    model.slug = slug;
  }

  models.sort((left, right) => {
    const brand = BRAND_ORDER.indexOf(left.brand) - BRAND_ORDER.indexOf(right.brand);
    if (brand !== 0) return brand;
    if (right.year !== left.year) return right.year - left.year;
    return left.name.localeCompare(right.name, "en");
  });

  return models.map((model) => ({
    slug: model.slug,
    brand: model.brand,
    name: model.name,
    year: model.year,
    tier: model.tier,
    techApiSlug: model.techApiSlug,
  }));
}

/** Representative Romanian-shop phones used when TechAPI cannot be downloaded. */
const FALLBACK_ROWS = [
  ["Apple", "iPhone XR", 2018],
  ["Apple", "iPhone XS", 2018],
  ["Apple", "iPhone XS Max", 2018],
  ["Apple", "iPhone 11", 2019],
  ["Apple", "iPhone 11 Pro", 2019],
  ["Apple", "iPhone 11 Pro Max", 2019],
  ["Apple", "iPhone SE (2020)", 2020],
  ["Apple", "iPhone 12", 2020],
  ["Apple", "iPhone 12 mini", 2020],
  ["Apple", "iPhone 12 Pro", 2020],
  ["Apple", "iPhone 12 Pro Max", 2020],
  ["Apple", "iPhone 13", 2021],
  ["Apple", "iPhone 13 mini", 2021],
  ["Apple", "iPhone 13 Pro", 2021],
  ["Apple", "iPhone 13 Pro Max", 2021],
  ["Apple", "iPhone SE (2022)", 2022],
  ["Apple", "iPhone 14", 2022],
  ["Apple", "iPhone 14 Plus", 2022],
  ["Apple", "iPhone 14 Pro", 2022],
  ["Apple", "iPhone 14 Pro Max", 2022],
  ["Apple", "iPhone 15", 2023],
  ["Apple", "iPhone 15 Plus", 2023],
  ["Apple", "iPhone 15 Pro", 2023],
  ["Apple", "iPhone 15 Pro Max", 2023],
  ["Apple", "iPhone 16", 2024],
  ["Apple", "iPhone 16 Plus", 2024],
  ["Apple", "iPhone 16 Pro", 2024],
  ["Apple", "iPhone 16 Pro Max", 2024],
  ["Apple", "iPhone 16e", 2025],
  ["Samsung", "Galaxy S9", 2018],
  ["Samsung", "Galaxy Note 9", 2018],
  ["Samsung", "Galaxy S10", 2019],
  ["Samsung", "Galaxy S10e", 2019],
  ["Samsung", "Galaxy S10 Plus", 2019],
  ["Samsung", "Galaxy Note 10", 2019],
  ["Samsung", "Galaxy A10", 2019],
  ["Samsung", "Galaxy A20", 2019],
  ["Samsung", "Galaxy A30", 2019],
  ["Samsung", "Galaxy A40", 2019],
  ["Samsung", "Galaxy A50", 2019],
  ["Samsung", "Galaxy A70", 2019],
  ["Samsung", "Galaxy S20", 2020],
  ["Samsung", "Galaxy S20 Plus", 2020],
  ["Samsung", "Galaxy S20 Ultra", 2020],
  ["Samsung", "Galaxy Note 20", 2020],
  ["Samsung", "Galaxy Note 20 Ultra", 2020],
  ["Samsung", "Galaxy A51", 2020],
  ["Samsung", "Galaxy A71", 2020],
  ["Samsung", "Galaxy A12", 2020],
  ["Samsung", "Galaxy Z Flip", 2020],
  ["Samsung", "Galaxy Z Fold 2", 2020],
  ["Samsung", "Galaxy S21", 2021],
  ["Samsung", "Galaxy S21 Plus", 2021],
  ["Samsung", "Galaxy S21 Ultra", 2021],
  ["Samsung", "Galaxy A52", 2021],
  ["Samsung", "Galaxy A72", 2021],
  ["Samsung", "Galaxy A32", 2021],
  ["Samsung", "Galaxy A22", 2021],
  ["Samsung", "Galaxy Z Flip 3", 2021],
  ["Samsung", "Galaxy Z Fold 3", 2021],
  ["Samsung", "Galaxy S22", 2022],
  ["Samsung", "Galaxy S22 Plus", 2022],
  ["Samsung", "Galaxy S22 Ultra", 2022],
  ["Samsung", "Galaxy A13", 2022],
  ["Samsung", "Galaxy A23", 2022],
  ["Samsung", "Galaxy A33", 2022],
  ["Samsung", "Galaxy A53", 2022],
  ["Samsung", "Galaxy A73", 2022],
  ["Samsung", "Galaxy Z Flip 4", 2022],
  ["Samsung", "Galaxy Z Fold 4", 2022],
  ["Samsung", "Galaxy S23", 2023],
  ["Samsung", "Galaxy S23 Plus", 2023],
  ["Samsung", "Galaxy S23 Ultra", 2023],
  ["Samsung", "Galaxy S23 FE", 2023],
  ["Samsung", "Galaxy A14", 2023],
  ["Samsung", "Galaxy A24", 2023],
  ["Samsung", "Galaxy A34", 2023],
  ["Samsung", "Galaxy A54", 2023],
  ["Samsung", "Galaxy Z Flip 5", 2023],
  ["Samsung", "Galaxy Z Fold 5", 2023],
  ["Samsung", "Galaxy S24", 2024],
  ["Samsung", "Galaxy S24 Plus", 2024],
  ["Samsung", "Galaxy S24 Ultra", 2024],
  ["Samsung", "Galaxy S24 FE", 2025],
  ["Samsung", "Galaxy A15", 2023],
  ["Samsung", "Galaxy A25", 2024],
  ["Samsung", "Galaxy A35", 2024],
  ["Samsung", "Galaxy A55", 2024],
  ["Samsung", "Galaxy A16", 2024],
  ["Samsung", "Galaxy A56", 2025],
  ["Samsung", "Galaxy Z Flip 6", 2024],
  ["Samsung", "Galaxy Z Fold 6", 2024],
  ["Xiaomi", "Redmi Note 8", 2019],
  ["Xiaomi", "Redmi Note 9", 2020],
  ["Xiaomi", "Redmi Note 10", 2021],
  ["Xiaomi", "Redmi Note 10 Pro", 2021],
  ["Xiaomi", "Redmi Note 11", 2022],
  ["Xiaomi", "Redmi Note 11 Pro", 2022],
  ["Xiaomi", "Redmi Note 12", 2023],
  ["Xiaomi", "Redmi Note 12 Pro", 2023],
  ["Xiaomi", "Redmi Note 13", 2024],
  ["Xiaomi", "Redmi Note 13 Pro", 2024],
  ["Xiaomi", "Redmi Note 13 Pro+", 2024],
  ["Xiaomi", "Redmi Note 14", 2025],
  ["Xiaomi", "Redmi Note 14 Pro", 2025],
  ["Xiaomi", "Xiaomi 13", 2023],
  ["Xiaomi", "Xiaomi 14", 2024],
  ["Poco", "Poco X3", 2020],
  ["Poco", "Poco F3", 2021],
  ["Poco", "Poco F4", 2022],
  ["Poco", "Poco M5", 2022],
  ["Poco", "Poco X5", 2023],
  ["Poco", "Poco F5", 2023],
  ["Poco", "Poco X6", 2024],
  ["Poco", "Poco F6", 2024],
  ["Google", "Pixel 6", 2021],
  ["Google", "Pixel 6 Pro", 2021],
  ["Google", "Pixel 7", 2022],
  ["Google", "Pixel 7 Pro", 2022],
  ["Google", "Pixel 8", 2023],
  ["Google", "Pixel 8 Pro", 2023],
  ["Google", "Pixel 9", 2024],
  ["Google", "Pixel 9 Pro", 2024],
  ["Honor", "Honor X8", 2022],
  ["Honor", "Honor 90", 2023],
  ["Honor", "Honor Magic 5 Pro", 2023],
  ["Honor", "Honor Magic 6 Pro", 2024],
  ["Honor", "Honor 200", 2024],
  ["Motorola", "Motorola Moto G54", 2023],
  ["Motorola", "Motorola Moto G84", 2023],
  ["Motorola", "Motorola Edge 40", 2023],
  ["Motorola", "Motorola Edge 50", 2024],
  ["OnePlus", "OnePlus Nord 2", 2021],
  ["OnePlus", "OnePlus 11", 2023],
  ["OnePlus", "OnePlus Nord 3", 2023],
  ["OnePlus", "OnePlus 12", 2024],
  ["Realme", "Realme GT 2", 2022],
  ["Realme", "Realme 11", 2023],
  ["Realme", "Realme C55", 2023],
  ["Oppo", "Oppo Reno 8", 2022],
  ["Oppo", "Oppo A78", 2023],
  ["Oppo", "Oppo Reno 10", 2023],
  ["Huawei", "Huawei P30 Pro", 2019],
  ["Huawei", "Huawei P40 Pro", 2020],
  ["Huawei", "Huawei Nova 9", 2021],
  ["Huawei", "Huawei Pura 70", 2024],
  ["Nokia", "Nokia X30", 2022],
  ["Nokia", "Nokia G22", 2023],
  ["Nothing", "Nothing Phone (1)", 2022],
  ["Nothing", "Nothing Phone (2)", 2023],
  ["Nothing", "Nothing Phone (2a)", 2024],
];

function fallbackModels() {
  return FALLBACK_ROWS.map(([brand, name, year]) => ({
    slug: slugify(name),
    brand,
    name,
    year,
    tier: tierFor(brand, name),
    techApiSlug: "",
  }));
}

function assertCatalog(models) {
  const slugs = new Set();
  if (!Array.isArray(models) || models.length < 80 || models.length > MAX_MODELS) {
    throw new Error(`model count ${models?.length} is outside 80–${MAX_MODELS}`);
  }
  for (const model of models) {
    if (!model.slug || slugs.has(model.slug)) throw new Error(`bad or duplicate slug ${model.slug}`);
    slugs.add(model.slug);
    if (!BRAND_ORDER.includes(model.brand)) throw new Error(`unexpected brand ${model.brand}`);
    if (!TIER_IDS.has(model.tier)) throw new Error(`bad tier ${model.tier} on ${model.slug}`);
    if (!Number.isInteger(model.year) || model.year < MIN_YEAR) throw new Error(`bad year on ${model.slug}`);
    if (typeof model.techApiSlug !== "string") throw new Error(`missing techApiSlug on ${model.slug}`);
  }
  for (const required of ["iphone-13", "galaxy-a54", "galaxy-s24", "pixel-8"]) {
    if (!slugs.has(required)) throw new Error(`missing ${required}`);
  }
  const counts = new Map();
  for (const model of models) counts.set(model.brand, (counts.get(model.brand) ?? 0) + 1);
  for (const brand of BRAND_ORDER) {
    if ((counts.get(brand) ?? 0) < 2) throw new Error(`too few ${brand} models`);
  }
  if (!models.some((model) => model.brand === "Xiaomi" && /Redmi Note/.test(model.name))) {
    throw new Error("missing a Redmi Note");
  }
}

async function writeModels(models, source) {
  assertCatalog(models);
  await mkdir(path.dirname(OUT_PATH), { recursive: true });
  await writeFile(OUT_PATH, `${JSON.stringify(models, null, 2)}\n`);
  const counts = new Map();
  for (const model of models) counts.set(model.brand, (counts.get(model.brand) ?? 0) + 1);
  const summary = BRAND_ORDER.filter((brand) => counts.has(brand))
    .map((brand) => `${brand} ${counts.get(brand)}`)
    .join(", ");
  console.log(`Wrote ${models.length} models (${source}) to ${OUT_PATH}`);
  console.log(summary);
}

async function main() {
  let rows;
  try {
    rows = await downloadIndex();
  } catch (error) {
    console.error("TechAPI download failed, writing the hand-built fallback.");
    console.error(error instanceof Error ? error.message : error);
    await writeModels(fallbackModels(), "fallback");
    return;
  }
  const models = await buildModels(rows);
  await writeModels(models, "TechAPI");
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) await main();

export { collapse, marketingName, acceptName, tierFor, slugify, guessYear };
