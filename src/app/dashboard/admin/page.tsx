import Link from "next/link";
import { sendTestEmail } from "@/app/actions/admin";
import { ActionForm } from "@/components/admin/ActionForm";
import { DayChart, type DayPoint } from "@/components/admin/DayChart";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { emailOn, env } from "@/lib/env";
import { getSettings } from "@/lib/settings";
import { backend } from "@/lib/storage";
import { utcDay } from "@/lib/usage";
import { formatBytes, VAULT_KINDS, type VaultKind } from "@/lib/vault";

const RANGES = [7, 30, 90];
const iso = (d: Date) => d.toISOString().slice(0, 10);

function Tile({ label, value, small }: { label: string; value: string; small: string }) {
  return (
    <div className="neu-in min-w-0 rounded-3xl p-4">
      <p className="text-sm font-bold text-neutral-600">{label}</p>
      <p className="text-3xl font-black tracking-tight">{value}</p>
      <p className="text-xs font-semibold text-neutral-500">{small}</p>
    </div>
  );
}

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireAdmin();
  const asked = Number((await searchParams).days);
  const days = RANGES.includes(asked) ? asked : 30;
  const since = utcDay(days - 1);
  const [users, unconfirmed, paused, newWeek, activeWeek, files, kinds, joined, used, visited, settings] = await Promise.all([
    db.creator.count(),
    db.creator.count({ where: { emailVerifiedAt: null } }),
    db.creator.count({ where: { pausedAt: { not: null } } }),
    db.creator.count({ where: { createdAt: { gte: utcDay(6) } } }),
    db.usageDay.groupBy({ by: ["creatorId"], where: { day: { gte: utcDay(6) } } }),
    db.vaultItem.aggregate({ _count: true, _sum: { size: true } }),
    db.vaultItem.groupBy({ by: ["kind"], _count: true, _sum: { size: true }, orderBy: { _sum: { size: "desc" } } }),
    db.$queryRaw<{ day: string; n: number }[]>`SELECT to_char("createdAt", 'YYYY-MM-DD') AS day, count(*)::int AS n FROM "Creator" WHERE "createdAt" >= ${since} GROUP BY 1`,
    db.usageDay.groupBy({ by: ["day"], where: { day: { gte: since } }, _count: true, _sum: { ai: true } }),
    db.visitDay.findMany({ where: { day: { gte: since } } }),
    getSettings(),
  ]);

  const series = (rows: [string, number][]): DayPoint[] => {
    const byDay = new Map(rows);
    return Array.from({ length: days }, (_, i) => iso(utcDay(days - 1 - i))).map((day) => ({ day, n: byDay.get(day) ?? 0 }));
  };
  const visits = series(visited.map((v) => [iso(v.day), v.visits]));
  const signups = series(joined.map((j) => [j.day, j.n]));
  const active = series(used.map((u) => [iso(u.day), u._count]));
  const ai = series(used.map((u) => [iso(u.day), u._sum.ai ?? 0]));
  const today = days - 1;

  const status = [
    { name: "Emails", good: emailOn(), text: emailOn() ? "Set up" : "Not set up: new accounts skip confirming their email, and password links can't be sent" },
    { name: "AI helper", good: !!env.geminiApiKey && settings.aiOn, text: !env.geminiApiKey ? "Its key is missing" : settings.aiOn ? "On" : "Switched off in Settings" },
    { name: "File storage", good: backend() !== "local", text: backend() === "local" ? "On this computer only (for testing)" : "Set up" },
    { name: "New sign-ups", good: settings.signupsOpen, text: settings.signupsOpen ? "Open" : "Closed in Settings" },
  ];

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Tile label="Users" value={users.toLocaleString("en-US")} small={`${newWeek} new in 7 days`} />
        <Tile label="Active today" value={String(active[today].n)} small={`${activeWeek.length} in 7 days`} />
        <Tile label="AI requests today" value={ai[today].n.toLocaleString("en-US")} small={settings.aiPerDay ? `Limit ${settings.aiPerDay} per person` : "No limit set"} />
        <Tile label="Files saved" value={files._count.toLocaleString("en-US")} small={formatBytes(files._sum.size ?? 0)} />
      </div>
      {(unconfirmed > 0 || paused > 0) && (
        <p className="flex flex-wrap gap-x-5 text-sm font-bold text-(--pt)">
          {unconfirmed > 0 && <Link className="inline-flex min-h-11 items-center underline" href="/dashboard/admin/users?show=unconfirmed">{unconfirmed} with an unconfirmed email</Link>}
          {paused > 0 && <Link className="inline-flex min-h-11 items-center underline" href="/dashboard/admin/users?show=paused">{paused} paused</Link>}
        </p>
      )}

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-black">Analytics</h2>
          <div className="flex gap-2 text-sm font-bold">
            {RANGES.map((r) => (
              <Link key={r} scroll={false} href={`/dashboard/admin?days=${r}`} aria-current={r === days ? "true" : undefined} className={`flex min-h-11 items-center rounded-full px-4 ${r === days ? "neu-on" : "neu-up"}`}>{r} days</Link>
            ))}
          </div>
        </div>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <DayChart title="Homepage visits" points={visits} />
          <DayChart title="New sign-ups" points={signups} />
          {/* The same person can be active on many days, so a total would count them again and again. */}
          <DayChart title="People active each day" average points={active} />
          <DayChart title="AI requests" points={ai} />
        </div>
        <details className="mt-5">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold text-(--pt)">See the numbers as a table</summary>
          <div className="neu-in max-h-80 overflow-auto rounded-3xl p-3">
            <table className="w-full text-right text-sm tabular-nums">
              <thead className="text-xs text-neutral-600"><tr><th className="p-1.5 text-left">Day</th><th className="p-1.5">Visits</th><th className="p-1.5">Sign-ups</th><th className="p-1.5">Active</th><th className="p-1.5">AI</th></tr></thead>
              <tbody>
                {visits.map((v, i) => (
                  <tr key={v.day}><td className="whitespace-nowrap p-1.5 text-left">{v.day}</td><td className="p-1.5">{v.n}</td><td className="p-1.5">{signups[i].n}</td><td className="p-1.5">{active[i].n}</td><td className="p-1.5">{ai[i].n}</td></tr>
                )).reverse()}
              </tbody>
            </table>
          </div>
        </details>
        <p className="mt-2 text-xs font-semibold text-neutral-500">Days follow UTC time. Visits, active people and AI requests are counted from the day this page went live, so earlier days show 0. Visits are page openings, not separate people.</p>
      </section>

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="card">
          <h2 className="text-lg font-black">Is everything working?</h2>
          <ul className="mt-3 space-y-2.5 text-sm">
            {status.map((s) => (
              <li key={s.name} className="flex gap-2"><span aria-hidden>{s.good ? "✅" : "⚠️"}</span><span><b>{s.name}:</b> {s.text}</span></li>
            ))}
          </ul>
          {emailOn() && <div className="mt-4"><ActionForm action={sendTestEmail} button="Send me a test email" pending="Sending…" look="btn-secondary" /></div>}
        </section>
        <section className="card">
          <h2 className="text-lg font-black">What&apos;s in the Media Vaults</h2>
          {kinds.length ? (
            <ul className="mt-3 space-y-2.5 text-sm">
              {kinds.map((k) => (
                <li key={k.kind} className="flex justify-between gap-3"><b>{VAULT_KINDS[k.kind as VaultKind] ?? VAULT_KINDS.other}</b><span className="tabular-nums text-neutral-600">{k._count.toLocaleString("en-US")} · {formatBytes(k._sum.size ?? 0)}</span></li>
              ))}
            </ul>
          ) : <p className="mt-3 text-sm text-neutral-600">No files yet.</p>}
        </section>
      </div>
    </div>
  );
}
