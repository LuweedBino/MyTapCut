import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { readEmailChangeToken, sendEmailChangedNotice } from "@/lib/emailChange";

// The link sent to a new email address from the Account page.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const back = (status: string) => NextResponse.redirect(new URL(`/dashboard/account?email=${status}`, url));
  const data = await readEmailChangeToken(url.searchParams.get("token") ?? "");
  const creator = data && (await db.creator.findUnique({ where: { id: data.creatorId } }));
  if (!data || !creator || creator.email !== data.from) return back(creator?.email === data?.to ? "done" : "bad");
  if (await db.creator.findUnique({ where: { email: data.to } })) return back("taken");
  await db.creator.update({ where: { id: creator.id }, data: { email: data.to, emailVerifiedAt: creator.emailVerifiedAt ?? new Date() } });
  await sendEmailChangedNotice(creator.displayName, data.from, data.to).catch((e) => console.error("Email changed notice failed", e));
  await createSession(creator.id);
  return back("done");
}
