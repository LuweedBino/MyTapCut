import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { createUser } from "@/app/actions/admin";
import { ActionForm } from "@/components/admin/ActionForm";
import { When } from "@/components/admin/When";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatBytes } from "@/lib/vault";

const PER_PAGE = 25;
const SHOW: Record<string, { label: string; where: Prisma.CreatorWhereInput }> = {
  all: { label: "Everyone", where: {} },
  admins: { label: "Admins", where: { role: "admin" } },
  unconfirmed: { label: "Email not confirmed", where: { emailVerifiedAt: null } },
  paused: { label: "Paused", where: { pausedAt: { not: null } } },
};
const SORT: Record<string, { label: string; by: Prisma.CreatorOrderByWithRelationInput }> = {
  new: { label: "Newest first", by: { createdAt: "desc" } },
  seen: { label: "Last active", by: { lastSeenAt: { sort: "desc", nulls: "last" } } },
  name: { label: "Name (A–Z)", by: { displayName: "asc" } },
  files: { label: "Most files", by: { vaultItems: { _count: "desc" } } },
};

export default async function AdminUsers({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const params = await searchParams;
  const one = (k: string) => (typeof params[k] === "string" ? params[k] : "");
  const q = one("q").trim().slice(0, 100);
  const show = Object.hasOwn(SHOW, one("show")) ? one("show") : "all";
  const sort = Object.hasOwn(SORT, one("sort")) ? one("sort") : "new";
  const where: Prisma.CreatorWhereInput = {
    ...SHOW[show].where,
    ...(q ? { OR: [{ email: { contains: q, mode: "insensitive" } }, { displayName: { contains: q, mode: "insensitive" } }] } : {}),
  };
  const count = await db.creator.count({ where });
  const pages = Math.max(1, Math.ceil(count / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(one("page"))) || 1));
  const users = await db.creator.findMany({
    where,
    orderBy: [SORT[sort].by, { id: "asc" }],
    skip: (page - 1) * PER_PAGE,
    take: PER_PAGE,
    select: { id: true, displayName: true, email: true, role: true, pausedAt: true, emailVerifiedAt: true, createdAt: true, lastSeenAt: true },
  });
  const space = new Map((await db.vaultItem.groupBy({ by: ["creatorId"], where: { creatorId: { in: users.map((u) => u.id) } }, _count: true, _sum: { size: true } })).map((s) => [s.creatorId, s]));
  const to = (n: number) => `/dashboard/admin/users?${new URLSearchParams({ q, show, sort, page: String(n) })}`;

  return (
    <div className="space-y-6">
      {one("deleted") && <p className="rounded-2xl bg-green-50 px-3 py-2 text-sm text-green-800">✓ Account deleted</p>}
      <details className="card">
        <summary className="flex min-h-11 cursor-pointer items-center text-lg font-black">＋ Add a user</summary>
        <ActionForm action={createUser} button="Make the account" clear className="mt-3 space-y-3">
          <div><label className="label" htmlFor="new-name">Name</label><input className="input" id="new-name" name="displayName" required maxLength={80} autoComplete="off" /></div>
          <div><label className="label" htmlFor="new-email">Email</label><input className="input" id="new-email" name="email" type="email" required autoComplete="off" /></div>
          <div>
            <label className="label" htmlFor="new-password">Password (you can leave this empty)</label>
            <input className="input" id="new-password" name="password" type="password" minLength={8} maxLength={72} autoComplete="new-password" />
            <p className="mt-1.5 text-xs font-semibold text-neutral-500">Empty is best: we email them a link to choose their own.</p>
          </div>
        </ActionForm>
      </details>

      <form className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
        <input className="input" name="q" type="search" defaultValue={q} placeholder="Find a name or email" aria-label="Find a name or email" />
        <select className="input" name="show" defaultValue={show} aria-label="Which users">{Object.entries(SHOW).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}</select>
        <select className="input" name="sort" defaultValue={sort} aria-label="Order">{Object.entries(SORT).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}</select>
        <button className="btn">Find</button>
      </form>

      <p className="text-sm font-bold text-neutral-600">{count.toLocaleString("en-US")} {count === 1 ? "user" : "users"}</p>
      <ul className="space-y-4">
        {users.map((u) => (
          <li key={u.id}>
            <Link href={`/dashboard/admin/users/${u.id}`} className="neu-up flex items-center gap-3 rounded-3xl p-4">
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2">
                  <b className="max-w-full truncate">{u.displayName}</b>
                  {u.role === "admin" && <span className="text-xs font-bold text-(--pt)">🛠️ Admin</span>}
                  {u.pausedAt && <span className="text-xs font-bold text-red-700">⏸ Paused</span>}
                  {!u.emailVerifiedAt && <span className="text-xs font-bold text-neutral-600">📬 Not confirmed</span>}
                </span>
                <span className="block truncate text-sm text-neutral-600">{u.email}</span>
                <span className="mt-1 block text-xs font-semibold text-neutral-500">
                  Joined <When at={u.createdAt} /> · Active <When at={u.lastSeenAt} /> · {space.get(u.id)?._count ?? 0} files, {formatBytes(space.get(u.id)?._sum.size ?? 0)}
                </span>
              </span>
              <span aria-hidden className="text-xl text-(--pt)">›</span>
            </Link>
          </li>
        ))}
      </ul>
      {!users.length && <p className="text-sm text-neutral-600">Nobody matches that.</p>}
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-center gap-4 text-sm font-bold">
          {page > 1 && <Link className="btn-secondary" href={to(page - 1)}>← Back</Link>}
          <span>{page} of {pages}</span>
          {page < pages && <Link className="btn-secondary" href={to(page + 1)}>Next →</Link>}
        </nav>
      )}
    </div>
  );
}
