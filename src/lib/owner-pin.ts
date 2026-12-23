/**
 * Owner PIN resolution.
 *
 * The PIN is never hardcoded — it always comes from the environment:
 *   1. `import.meta.env.VITE_OWNER_PIN` — client-visible copy (Vite-style
 *      bundlers / `NEXT_PUBLIC_*` style builds). Used only for instant
 *      feedback in the PIN gate.
 *   2. `process.env.VITE_OWNER_PIN` / `process.env.NEXT_PUBLIC_OWNER_PIN` —
 *      server-side copy. This is the authoritative value; it is never shipped
 *      to the browser because it is read in a route handler.
 *
 * Documented in `.env.example`. `.env` and `.env*.local` stay gitignored.
 */

export const OWNER_SESSION_COOKIE = "lk_owner_session";
export const OWNER_SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

type MaybeEnv = Record<string, string | undefined>;

function viteEnv(): MaybeEnv {
  try {
    return (import.meta.env ?? {}) as unknown as MaybeEnv;
  } catch {
    return {};
  }
}

function processEnv(): MaybeEnv {
  if (typeof process === "undefined" || !process.env) return {};
  return process.env as MaybeEnv;
}

/** PIN the browser can see (may be undefined — the server still verifies). */
export function clientOwnerPin(): string | undefined {
  const value = viteEnv().VITE_OWNER_PIN ?? processEnv().NEXT_PUBLIC_OWNER_PIN;
  return value && value.length > 0 ? value : undefined;
}

/** PIN the server can see — authoritative. */
export function serverOwnerPin(): string | undefined {
  const value = processEnv().VITE_OWNER_PIN ?? processEnv().NEXT_PUBLIC_OWNER_PIN;
  return value && value.length > 0 ? value : undefined;
}

/** Constant-time-ish comparison that works in both browser and Node. */
export function secureCompare(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
