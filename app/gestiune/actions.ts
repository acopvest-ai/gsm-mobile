/**
 * Staff form actions. Each one checks the session, then writes through validateShop
 * and saveShop. Failures redirect with a fixed notice code, never the typed text.
 */
"use server";

import { redirect } from "next/navigation";

import { clearStaffSession, hasStaffSession, signIn } from "@/lib/auth";
import {
  CatalogError,
  SERVICE_IDS,
  getModel,
  getShop,
  saveShop,
  validateShop,
  type ServiceId,
  type StockStatus,
} from "@/lib/catalog";
import type { SaveNotice } from "@/lib/staff-notices";
import { applyOfferingEdit, applyRepairEdit, restoreModelRepair, type OfferingKind } from "@/lib/staff-shop";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function clip(value: FormDataEntryValue | null, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function isCatalogError(error: unknown): error is CatalogError {
  return error instanceof Error && error.name === "CatalogError";
}

function noticeCode(error: CatalogError): SaveNotice {
  if (error.message.startsWith("Diagnosticul")) return "diagnostic";
  if (error.message.startsWith("Model")) return "model";
  if (error.message.includes("preț") || error.message.includes("Preț")) return "pret";
  return "invalid";
}

function backTo(formData: FormData, notice: { ok?: boolean; eroare?: SaveNotice }): never {
  const params = new URLSearchParams();
  const query = clip(formData.get("q"), 80);
  const model = clip(formData.get("model"), 80);
  if (query) params.set("q", query);
  if (SLUG.test(model)) params.set("model", model);
  if (notice.ok) params.set("salvat", "1");
  if (notice.eroare) params.set("eroare", notice.eroare);
  const search = params.toString();
  redirect(search ? `/gestiune?${search}` : "/gestiune");
}

async function requireStaff(): Promise<void> {
  if (!(await hasStaffSession())) redirect("/gestiune/login");
}

function readEnabled(formData: FormData): boolean {
  const value = formData.get("enabled");
  if (value === "true") return true;
  if (value === "false") return false;
  throw new CatalogError("Date invalide.");
}

function readKind(formData: FormData): OfferingKind {
  const value = formData.get("kind");
  if (value === "service" || value === "accessory") return value;
  throw new CatalogError("Date invalide.");
}

function readServiceId(formData: FormData): ServiceId {
  const value = formData.get("serviceId") ?? formData.get("id");
  if (typeof value === "string" && SERVICE_IDS.includes(value as ServiceId)) return value as ServiceId;
  throw new CatalogError("Serviciu necunoscut.");
}

function readStock(formData: FormData): StockStatus {
  const value = formData.get("stock");
  if (value === "in_shop" || value === "order" || value === "unavailable") return value;
  throw new CatalogError("Date invalide.");
}

function readPrice(formData: FormData): number {
  const value = formData.get("price");
  if (typeof value !== "string" || !/^[0-9]+$/.test(value)) {
    throw new CatalogError("Preț invalid.");
  }
  const price = Number(value);
  if (!Number.isInteger(price) || price > 20_000) throw new CatalogError("Preț invalid.");
  return price;
}

async function requireModel(slug: string) {
  if (!SLUG.test(slug)) throw new CatalogError("Modelul nu este în lista atelierului.");
  const model = await getModel(slug);
  if (!model) throw new CatalogError("Modelul nu este în lista atelierului.");
  return model;
}

/** Password form. Sets the cookie or returns to the login page with a notice code. */
export async function login(formData: FormData): Promise<void> {
  const raw = formData.get("password");
  const password = typeof raw === "string" ? raw : "";
  const result = await signIn(password);
  if (result !== "ok") redirect(`/gestiune/login?eroare=${result}`);
  redirect("/gestiune");
}

/** Clear the staff cookie. */
export async function logout(): Promise<void> {
  await clearStaffSession();
  redirect("/gestiune/login");
}

/** Save a service or accessory name, description, and on/off flag. */
export async function saveOffering(formData: FormData): Promise<void> {
  await requireStaff();
  try {
    const kind = readKind(formData);
    const id = clip(formData.get("id"), 40);
    const shop = applyOfferingEdit(await getShop(), kind, id, {
      name: clip(formData.get("name"), 120),
      description: clip(formData.get("description"), 300),
      enabled: readEnabled(formData),
    });
    await saveShop(validateShop(shop));
  } catch (error) {
    if (isCatalogError(error)) backTo(formData, { eroare: noticeCode(error) });
    throw error;
  }
  backTo(formData, { ok: true });
}

/** Save one model's price, stock, or removal for a single repair. */
export async function saveRepair(formData: FormData): Promise<void> {
  await requireStaff();
  try {
    const model = await requireModel(clip(formData.get("model"), 80));
    const shop = applyRepairEdit(await getShop(), model, readServiceId(formData), {
      price: readPrice(formData),
      stock: readStock(formData),
      enabled: readEnabled(formData),
    });
    await saveShop(validateShop(shop));
  } catch (error) {
    if (isCatalogError(error)) backTo(formData, { eroare: noticeCode(error) });
    throw error;
  }
  backTo(formData, { ok: true });
}

/** Clear a disabling override, or mark the repair enabled when another override remains. */
export async function restoreRepair(formData: FormData): Promise<void> {
  await requireStaff();
  try {
    const model = await requireModel(clip(formData.get("model"), 80));
    const shop = restoreModelRepair(await getShop(), model.slug, readServiceId(formData));
    await saveShop(validateShop(shop));
  } catch (error) {
    if (isCatalogError(error)) backTo(formData, { eroare: noticeCode(error) });
    throw error;
  }
  backTo(formData, { ok: true });
}
