/**
 * Keeps a catalog read out of the prerendered shell.
 * io() suspends during prerender; the file is read on the real request,
 * so a staff edit to shop.json is visible without rebuilding.
 */
import { io } from "next/cache";

export async function fresh<T>(read: () => Promise<T>): Promise<T> {
  await io();
  return read();
}
