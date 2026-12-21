import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { getCreator } from "@/lib/auth";
import { db } from "@/lib/db";
import { SHOOT_HOURS, ShootScenes } from "@/lib/phoneShoot";

const Body = z.object({ id: z.string().max(40).optional(), scenes: ShootScenes });

/** Starts a phone shoot (or updates its scenes and keeps it alive) for Build My Video. */
export async function POST(req: Request) {
  const creator = await getCreator();
  if (!creator) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const expiresAt = new Date(Date.now() + SHOOT_HOURS * 3600_000);
  const { id, scenes } = parsed.data;
  if (id) {
    const done = await db.phoneShoot.updateMany({ where: { id, creatorId: creator.id, expiresAt: { gt: new Date() } }, data: { scenes, expiresAt } });
    if (done.count) return NextResponse.json({ id, expiresAt });
  }
  // Old, finished shoots go; their clips stay in the Vault.
  await db.phoneShoot.deleteMany({ where: { creatorId: creator.id, expiresAt: { lt: new Date() } } });
  const shoot = await db.phoneShoot.create({ data: { id: nanoid(24), creatorId: creator.id, scenes, expiresAt } });
  return NextResponse.json({ id: shoot.id, expiresAt });
}
