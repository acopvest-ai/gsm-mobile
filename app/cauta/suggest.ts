"use server";

/**
 * Suggests a few models for the search combobox.
 * The full list stays on the server; the form still submits with GET.
 */
import { searchModels } from "@/lib/catalog";

export async function suggestModels(query: string): Promise<
  { slug: string; brand: string; name: string; year: number }[]
> {
  const trimmed = query.trim().slice(0, 80);
  if (trimmed.length < 2) return [];
  const models = await searchModels(trimmed);
  return models.slice(0, 8).map((model) => ({
    slug: model.slug,
    brand: model.brand,
    name: model.name,
    year: model.year,
  }));
}
