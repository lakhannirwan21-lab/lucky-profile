import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  OWNER_SESSION_COOKIE,
  OWNER_SESSION_MAX_AGE_SECONDS,
  secureCompare,
  serverOwnerPin,
} from "@/lib/owner-pin";
import {
  createSessionToken,
  verifySessionToken,
} from "@/lib/owner-session.server";

export const dynamic = "force-dynamic";

/** GET — is the visitor currently unlocked? */
export async function GET() {
  const pin = serverOwnerPin();
  if (!pin) {
    return NextResponse.json({ unlocked: false, configured: false });
  }
  const cookieStore = await cookies();
  const token = cookieStore.get(OWNER_SESSION_COOKIE)?.value;
  return NextResponse.json({ unlocked: verifySessionToken(token, pin), configured: true });
}

/** POST — exchange a PIN for a signed, httpOnly session cookie. */
export async function POST(request: Request) {
  const pin = serverOwnerPin();
  if (!pin) {
    return NextResponse.json(
      { unlocked: false, error: "Owner PIN is not configured on the server." },
      { status: 503 },
    );
  }

  let submitted = "";
  try {
    const body = await request.json();
    submitted = typeof body?.pin === "string" ? body.pin : "";
  } catch {
    submitted = "";
  }

  if (!secureCompare(submitted, pin)) {
    return NextResponse.json(
      { unlocked: false, error: "Incorrect PIN." },
      { status: 401 },
    );
  }

  const response = NextResponse.json({ unlocked: true, configured: true });
  response.cookies.set(OWNER_SESSION_COOKIE, createSessionToken(pin), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: OWNER_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

/** DELETE — lock again (logout). */
export async function DELETE() {
  const response = NextResponse.json({ unlocked: false });
  response.cookies.set(OWNER_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
