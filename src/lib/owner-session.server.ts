import { createHmac, timingSafeEqual } from "node:crypto";
import {
  OWNER_SESSION_COOKIE,
  OWNER_SESSION_MAX_AGE_SECONDS,
  serverOwnerPin,
} from "@/lib/owner-pin";

/**
 * Server-only owner session helpers.
 *
 * The signed cookie `lk_owner_session` proves the visitor entered the owner
 * PIN. It is created/cleared by `POST|DELETE /api/owner/session` and read by
 * the `/lucky` server component so the first paint already knows whether the
 * visitor is unlocked.
 */

export { OWNER_SESSION_COOKIE, OWNER_SESSION_MAX_AGE_SECONDS };

function sessionSecret(pin: string): string {
  const extra = process.env.OWNER_SESSION_SECRET;
  if (extra && extra.length > 0) return extra;
  return createHmac("sha256", "lakhan-owner-session").update(pin).digest("hex");
}

function sign(expiry: number, pin: string): string {
  const mac = createHmac("sha256", sessionSecret(pin))
    .update(String(expiry))
    .digest("hex");
  return `${expiry}.${mac}`;
}

export function verifySessionToken(
  token: string | undefined,
  pin: string | undefined,
): boolean {
  if (!token || !pin) return false;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return false;
  const expiry = Number(payload);
  if (!Number.isFinite(expiry) || expiry < Date.now()) return false;
  const expected = createHmac("sha256", sessionSecret(pin))
    .update(payload)
    .digest("hex");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** True when the current PIN is configured on the server. */
export function ownerPinConfigured(): boolean {
  return Boolean(serverOwnerPin());
}

/** Creates a signed session token for the given PIN. */
export function createSessionToken(pin: string): string {
  const expiry = Date.now() + OWNER_SESSION_MAX_AGE_SECONDS * 1000;
  return sign(expiry, pin);
}
