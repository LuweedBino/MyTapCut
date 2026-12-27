import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { liveShoot } from "@/lib/phoneShoot";
import { vaultQuota } from "@/lib/settings";
import { newKey, uploadUrl } from "@/lib/storage";
import { formatBytes, VAULT_MAX_BYTES } from "@/lib/vault";

const Body = z.object({
  filename: z.string().min(1).max(200),
  contentType: z.string().max(200),
  size: z.number().int().positive(),
  kind: z.enum(["clip", "voice"]).default("clip"),
});

/** The phone asks where to upload a clip; the shoot's link stands in for a sign-in. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const shoot = await liveShoot((await params).id);
  if (!shoot) return NextResponse.json({ error: "This link has expired. Open the QR code on your computer again." }, { status: 404 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { filename, contentType, size, kind } = parsed.data;
  const ok = kind === "voice" ? contentType.startsWith("audio/") || /\.(wav|m4a|mp3|webm|ogg)$/i.test(filename) : contentType.startsWith("video/") || /\.(mp4|mov|webm|m4v|3gp|mkv)$/i.test(filename);
  if (!ok) return NextResponse.json({ error: kind === "voice" ? "Only recordings can be sent" : "Only videos can be sent" }, { status: 400 });
  if (size > VAULT_MAX_BYTES) return NextResponse.json({ error: `That video is too big (over ${formatBytes(VAULT_MAX_BYTES)})` }, { status: 413 });
  const quota = await vaultQuota();
  const used = (await db.vaultItem.aggregate({ where: { creatorId: shoot.creatorId }, _sum: { size: true } }))._sum.size ?? 0;
  if (used + size > quota) return NextResponse.json({ error: "Your Media Vault is full. Delete some files to make room." }, { status: 413 });
  const key = newKey("private", shoot.creatorId, filename);
  return NextResponse.json({ key, url: await uploadUrl(key, contentType || (kind === "voice" ? "audio/wav" : "video/mp4")) });
}
