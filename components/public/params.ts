/**
 * Reads one query value as a single line of text.
 */
export function firstParam(
  value: string | string[] | undefined,
  max: number,
): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") return "";
  return raw.trim().replace(/\s+/g, " ").slice(0, max);
}
