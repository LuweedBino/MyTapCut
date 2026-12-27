import { z } from "zod";
import { db } from "./db";

// "Film on my phone" (Build My Video's Footage step on a computer): each scene shows a QR code for
// /film/<shoot id>?s=<scene>. The phone needs no sign-in: the long random id is the key, so it
// only works for SHOOT_HOURS, and takes land in the creator's Vault, where the computer picks them up.
export const SHOOT_HOURS = 6;
export const MAX_TAKES = 120;
export const PHONE_FOLDER = "📱 Phone takes";

/** Editor files the phone page may load while a shoot is live: the in-page camera and the voiceover teleprompter. */
export const PHONE_SCRIPTS: Record<string, string> = { camera: "video-camera.js", voiceover: "video-voiceover.js" };

export const ShootScene = z.object({
  label: z.string().trim().max(80).default(""),
  line: z.string().trim().max(600).default(""),
  say: z.string().trim().max(600).default(""),
  shot: z.string().trim().max(600).default(""),
  secs: z.number().min(0).max(300).default(0),
  talk: z.boolean().default(false),
  // For the voiceover teleprompter: the scene's line and its planned length.
  vline: z.string().trim().max(600).default(""),
  vsecs: z.number().min(0).max(60).default(0),
});
export type ShootScene = z.infer<typeof ShootScene>;
export const ShootScenes = z.array(ShootScene).min(1).max(30);

export function parseShootScenes(value: unknown): ShootScene[] {
  const parsed = ShootScenes.safeParse(value);
  return parsed.success ? parsed.data : [];
}

/** A shoot that hasn't expired, or null. */
export async function liveShoot(id: string) {
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(id)) return null;
  const shoot = await db.phoneShoot.findUnique({ where: { id }, include: { creator: { select: { pausedAt: true } } } });
  return shoot && !shoot.creator.pausedAt && shoot.expiresAt > new Date() ? shoot : null;
}
