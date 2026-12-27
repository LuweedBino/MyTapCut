import { db } from "./db";
import { getSettings } from "./settings";

// The numbers behind the admin page. Days are UTC. Counting never gets in the way: if it fails, the page still works.
const SEEN_EVERY_MS = 10 * 60_000;

/** Midnight UTC, `ago` days back. */
export function utcDay(ago = 0) {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - ago));
}

/** Notes that an account is being used, at most every 10 minutes. */
export async function markSeen(creator: { id: string; lastSeenAt: Date | null }) {
  const now = new Date();
  const last = creator.lastSeenAt;
  if (last && now.getTime() - last.getTime() < SEEN_EVERY_MS && last >= utcDay()) return;
  try {
    await db.$transaction([
      db.creator.update({ where: { id: creator.id }, data: { lastSeenAt: now } }),
      db.usageDay.createMany({ data: { creatorId: creator.id, day: utcDay() }, skipDuplicates: true }),
    ]);
  } catch (e) {
    console.error("markSeen failed", e);
  }
}

/** Counts one AI request. Returns why it can't go ahead (AI switched off, or today's limit reached), or null. */
export async function countAi(creator: { id: string; role: string }): Promise<string | null> {
  const { aiOn, aiPerDay } = await getSettings();
  if (!aiOn) return "The AI helper is switched off right now. Please try again later.";
  const limit = aiPerDay > 0 && creator.role !== "admin" ? aiPerDay : 2_000_000_000;
  // One statement, so several requests at once can't slip past the limit.
  const counted = await db.$executeRaw`
    INSERT INTO "UsageDay" ("creatorId", "day", "ai") VALUES (${creator.id}, ${utcDay().toISOString().slice(0, 10)}::date, 1)
    ON CONFLICT ("creatorId", "day") DO UPDATE SET "ai" = "UsageDay"."ai" + 1 WHERE "UsageDay"."ai" < ${limit}`;
  return counted ? null : `You've used today's ${aiPerDay} AI requests. You get more tomorrow.`;
}

/** Counts a homepage visit, leaving out search engines, link previews and Next.js loading the page ahead of time. */
export async function countVisit(headers: Headers) {
  const agent = headers.get("user-agent") ?? "";
  if (!agent || /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse|monitor|curl|vercel/i.test(agent)) return;
  if (headers.has("next-router-prefetch") || /prefetch/.test(headers.get("purpose") ?? headers.get("sec-purpose") ?? "")) return;
  await db.visitDay
    .upsert({ where: { day: utcDay() }, create: { day: utcDay(), visits: 1 }, update: { visits: { increment: 1 } } })
    .catch((e) => console.error("countVisit failed", e));
}
