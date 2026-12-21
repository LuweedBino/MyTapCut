import { NextResponse } from "next/server";
import { getCreator } from "@/lib/auth";
import { db } from "@/lib/db";

/** The computer asks every few seconds which clips the phone has sent. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const creator = await getCreator();
  if (!creator) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { id } = await params;
  const shoot = await db.phoneShoot.findFirst({
    where: { id, creatorId: creator.id },
    select: {
      expiresAt: true,
      takes: { orderBy: { createdAt: "asc" }, select: { id: true, scene: true, kind: true, meta: true, vaultItem: { select: { id: true, name: true, contentType: true } } } },
    },
  });
  if (!shoot) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(
    {
      expired: shoot.expiresAt < new Date(),
      takes: shoot.takes.map((t) => ({ id: t.id, scene: t.scene, kind: t.kind, meta: t.meta, vaultId: t.vaultItem.id, name: t.vaultItem.name, contentType: t.vaultItem.contentType })),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
