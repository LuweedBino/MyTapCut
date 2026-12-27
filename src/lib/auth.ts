import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";
import { emailOn, env } from "./env";
import { markSeen } from "./usage";

const COOKIE = "mytapcut_session";
const MAX_AGE = 60 * 60 * 24 * 30;

function key() {
  if (env.authSecret.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters");
  return new TextEncoder().encode(env.authSecret);
}

export async function createSession(creatorId: string) {
  const token = await new SignJWT({ sub: creatorId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function verifySessionToken(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    // Emailed links are signed with the same key but carry a purpose: they never count as a sign-in.
    if (typeof payload.sub !== "string" || typeof payload.iat !== "number" || payload.purpose !== undefined) return null;
    return { id: payload.sub, signedInAt: payload.iat };
  } catch {
    return null;
  }
}

/** The signed-in account, confirmed or not. Only the confirm-your-email pages should use this. */
export async function getSessionCreator() {
  const session = await verifySessionToken((await cookies()).get(COOKIE)?.value);
  if (!session) return null;
  const creator = await db.creator.findUnique({ where: { id: session.id } });
  if (!creator || creator.pausedAt) return null;
  // Tokens only hold whole seconds, so compare whole seconds.
  if (creator.signedOutAt && session.signedInAt < Math.floor(creator.signedOutAt.getTime() / 1000)) return null;
  return creator;
}

export function needsConfirming(creator: { emailVerifiedAt: Date | null }) {
  return emailOn() && !creator.emailVerifiedAt;
}

/** The signed-in account, or null when there's none or its email isn't confirmed yet. */
export async function getCreator() {
  const creator = await getSessionCreator();
  if (!creator || needsConfirming(creator)) return null;
  await markSeen(creator);
  return creator;
}

export async function requireCreator() {
  const creator = await getSessionCreator();
  if (!creator) redirect("/login");
  if (needsConfirming(creator)) redirect("/check-email");
  await markSeen(creator);
  return creator;
}

/** For everything under /dashboard/admin. Anyone else gets "page not found", so the page isn't given away. */
export async function requireAdmin() {
  const creator = await requireCreator();
  if (creator.role !== "admin") notFound();
  return creator;
}

export const SESSION_COOKIE = COOKIE;
