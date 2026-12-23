import { cookies } from "next/headers";
import OwnerConsole from "@/components/owner-console";
import {
  OWNER_SESSION_COOKIE,
  ownerPinConfigured,
  verifySessionToken,
} from "@/lib/owner-session.server";
import { serverOwnerPin } from "@/lib/owner-pin";

export const metadata = {
  title: "Owner console — Lakhan Nirwan",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Owner route.
 *
 * The session cookie is read on the server so the first paint already shows
 * either the PIN gate or the editor — no flash of the wrong state.
 */
export default async function LuckyPage() {
  const pin = serverOwnerPin();
  const configured = ownerPinConfigured();
  const cookieStore = await cookies();
  const token = cookieStore.get(OWNER_SESSION_COOKIE)?.value;
  const unlocked = verifySessionToken(token, pin);

  return <OwnerConsole initialUnlocked={unlocked} configured={configured} />;
}
