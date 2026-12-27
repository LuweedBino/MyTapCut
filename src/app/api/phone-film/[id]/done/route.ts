import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { liveShoot, MAX_TAKES, parseShootScenes, PHONE_FOLDER } from "@/lib/phoneShoot";
import { vaultQuota } from "@/lib/settings";
import { deleteObject, ownKey } from "@/lib/storage";
import { VAULT_MAX_BYTES } from "@/lib/vault";

const Meta = z.object({
  marks: z.array(z.number().min(0).max(3600)).max(30).default([]),
  dur: z.number().min(0).max(3600).default(0),
  lens: z.record(z.string().regex(/^\d{1,2}$/), z.number().min(1).max(60)).default({}),
});
const Body = z.object({
  kind: z.enum(["clip", "voice"]).default("clip"),
  meta: Meta.optional(),
  scene: z.number().int().min(-1).max(29),
  key: z.string().min(1).max(300),
  name: z.string().trim().min(1).max(200),
  contentType: z.string().max(200).default("video/mp4"),
  size: z.number().int().min(0).max(VAULT_MAX_BYTES),
});

/** The phone's clip is uploaded: it goes into the Vault and the computer picks it up for its scene. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const shoot = await liveShoot((await params).id);
  if (!shoot) return NextResponse.json({ error: "This link has expired. Open the QR code on your computer again." }, { status: 404 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { kind, name, contentType, size } = parsed.data;
  const scene = kind === "voice" ? -1 : parsed.data.scene;
  const key = ownKey(parsed.data.key, shoot.creatorId, "private");
  if (!key) return NextResponse.json({ error: "Invalid file" }, { status: 400 });
  if (scene < -1 || (kind === "clip" && scene < 0) || scene >= parseShootScenes(shoot.scenes).length) return NextResponse.json({ error: "That scene doesn't exist any more" }, { status: 400 });
  if ((await db.phoneTake.count({ where: { shootId: shoot.id } })) >= MAX_TAKES)
    return NextResponse.json({ error: "That's a lot of takes! Open a new QR code on your computer." }, { status: 429 });
  const quota = await vaultQuota();
  const used = (await db.vaultItem.aggregate({ where: { creatorId: shoot.creatorId }, _sum: { size: true } }))._sum.size ?? 0;
  if (used + size > quota) {
    await deleteObject(key).catch(() => {});
    return NextResponse.json({ error: "Your Media Vault is full. Delete some files to make room." }, { status: 413 });
  }
  const folder =
    (await db.vaultFolder.findFirst({ where: { creatorId: shoot.creatorId, name: PHONE_FOLDER }, select: { id: true } })) ??
    (await db.vaultFolder.create({ data: { creatorId: shoot.creatorId, name: PHONE_FOLDER }, select: { id: true } }));
  const item = await db.vaultItem.upsert({
    where: { key },
    update: {},
    create: { key, name, contentType: contentType || (kind === "voice" ? "audio/wav" : "video/mp4"), size, kind: kind === "voice" ? "audio" : "video", source: "upload", creatorId: shoot.creatorId, folderId: folder.id },
  });
  if (item.creatorId !== shoot.creatorId) return NextResponse.json({ error: "Invalid file" }, { status: 400 });
  const take = (await db.phoneTake.findFirst({ where: { vaultItemId: item.id } })) ?? (await db.phoneTake.create({ data: { shootId: shoot.id, scene, kind, meta: kind === "voice" ? (parsed.data.meta ?? { marks: [], dur: 0, lens: {} }) : undefined, vaultItemId: item.id } }));
  return NextResponse.json({ ok: true, id: take.id });
}
