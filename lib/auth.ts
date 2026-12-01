/**
 * Staff session for /gestiune.
 * The password and HMAC secret come from the environment. Nothing here logs them.
 * Five failed attempts in ten minutes lock sign-in for two minutes, in this process only.
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

import type { LoginNotice } from "@/lib/staff-notices";

/** httpOnly cookie. Path is /gestiune so public pages do not receive it. */
export const STAFF_COOKIE = "volber_staff";

const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const MAX_ATTEMPT_LENGTH = 4096;
const MAX_TOKEN_LENGTH = 512;
const FAILURE_LIMIT = 5;
const FAILURE_WINDOW_MS = 10 * 60 * 1000;
const LOCK_MS = 2 * 60 * 1000;

let failureCount = 0;
let windowStartedAt = 0;
let lockedUntil = 0;

export type SignInResult = "ok" | LoginNotice;

function secretsMatch(input: string, expected: string): boolean {
  const left = createHash("sha256").update(input, "utf8").digest();
  const right = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(left, right);
}

function signaturesMatch(input: string, expected: string): boolean {
  const left = Buffer.from(input);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function signPayload(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function issueToken(secret: string, now: number): string {
  const payload = Buffer.from(JSON.stringify({ exp: now + MAX_AGE_SECONDS * 1000 }), "utf8").toString(
    "base64url",
  );
  return `${payload}.${signPayload(payload, secret)}`;
}

function readToken(token: string, secret: string, now: number): boolean {
  if (token.length > MAX_TOKEN_LENGTH) return false;
  const dot = token.indexOf(".");
  if (dot <= 0 || dot !== token.lastIndexOf(".")) return false;
  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!signaturesMatch(signature, signPayload(payload, secret))) return false;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof parsed !== "object" || parsed === null || !("exp" in parsed)) return false;
    const exp = parsed.exp;
    if (typeof exp !== "number" || !Number.isFinite(exp)) return false;
    if (exp <= now) return false;
    if (exp > now + MAX_AGE_SECONDS * 1000 + 60_000) return false;
    return true;
  } catch {
    return false;
  }
}

function cookieOptions(now: number, maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/gestiune",
    maxAge,
    expires: new Date(now + maxAge * 1000),
  };
}

function registerFailure(now: number): void {
  if (windowStartedAt === 0 || now - windowStartedAt > FAILURE_WINDOW_MS) {
    windowStartedAt = now;
    failureCount = 1;
    return;
  }
  failureCount += 1;
  if (failureCount >= FAILURE_LIMIT) {
    lockedUntil = now + LOCK_MS;
    failureCount = 0;
    windowStartedAt = 0;
  }
}

function clearFailures(): void {
  failureCount = 0;
  windowStartedAt = 0;
  lockedUntil = 0;
}

/** True when the request carries an unexpired staff cookie. */
export async function hasStaffSession(): Promise<boolean> {
  const token = (await cookies()).get(STAFF_COOKIE)?.value;
  const secret = process.env.STAFF_SECRET;
  if (!token || !secret) return false;
  return readToken(token, secret, Date.now());
}

/**
 * Compare the submitted password and, on success, set the session cookie.
 * A lockout returns before the compare so a locked request cannot probe the password.
 */
export async function signIn(password: string): Promise<SignInResult> {
  const now = Date.now();
  if (now < lockedUntil) return "blocat";
  const expected = process.env.STAFF_PASSWORD;
  const secret = process.env.STAFF_SECRET;
  if (!expected || !secret) return "config";
  const candidate = password.length > MAX_ATTEMPT_LENGTH ? `${expected}\u0000` : password;
  const matches = secretsMatch(candidate, expected) && password.length <= MAX_ATTEMPT_LENGTH;
  if (!matches) {
    registerFailure(now);
    return now < lockedUntil ? "blocat" : "parola";
  }
  clearFailures();
  (await cookies()).set(STAFF_COOKIE, issueToken(secret, now), cookieOptions(now, MAX_AGE_SECONDS));
  return "ok";
}

/** Expire the staff cookie on the same path it was set. */
export async function clearStaffSession(): Promise<void> {
  const now = Date.now();
  (await cookies()).set(STAFF_COOKIE, "", cookieOptions(now, 0));
}
