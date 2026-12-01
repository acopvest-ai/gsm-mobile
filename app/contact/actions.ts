"use server";

/**
 * Saves a public booking. Validates, then appends data/requests.json.
 * No email is sent.
 */
import {
  appendRepairRequest,
  CatalogError,
  validateRepairRequest,
  type RepairRequest,
} from "@/lib/catalog";

export type BookingState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "saved"; request: RepairRequest };

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function submitRepairRequest(
  _previous: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const trap = formData.get("hp_field");
  const trapped = typeof trap === "string" ? trap.trim() !== "" : trap !== null;
  if (trapped) {
    return { status: "error", message: "Cererea nu a putut fi trimisă." };
  }

  try {
    const fields = validateRepairRequest({
      name: field(formData, "nume"),
      phone: field(formData, "telefon"),
      model: field(formData, "model"),
      defect: field(formData, "defect"),
      interval: field(formData, "interval"),
      message: field(formData, "mesaj"),
    });
    const request = await appendRepairRequest(fields);
    return { status: "saved", request };
  } catch (error) {
    if (error instanceof CatalogError) {
      return { status: "error", message: error.message };
    }
    console.error(error);
    return {
      status: "error",
      message: "Nu am putut nota cererea. Încearcă din nou.",
    };
  }
}
