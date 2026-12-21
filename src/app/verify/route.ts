import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { readVerifyToken } from "@/lib/verify";

// The link in the confirmation email: confirms the account and signs it in on this device.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const data = await readVerifyToken(url.searchParams.get("token") ?? "");
  const creator = data && (await db.creator.findUnique({ where: { id: data.creatorId } }));
  // An old link for an email the account no longer uses doesn't count.
  if (!data || !creator || creator.email !== data.email) return NextResponse.redirect(new URL("/check-email?bad=1", url));
  if (!creator.emailVerifiedAt) await db.creator.update({ where: { id: creator.id }, data: { emailVerifiedAt: new Date() } });
  await createSession(creator.id);
  return NextResponse.redirect(new URL("/dashboard/studio", url));
}
