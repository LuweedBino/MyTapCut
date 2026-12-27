import Link from "next/link";
import { notFound } from "next/navigation";
import { confirmUserEmail, deleteUser, pauseUser, saveUser, sendUserReset, setUserPassword, setUserRole, signOutUser } from "@/app/actions/admin";
import { ActionForm, AskFirst } from "@/components/admin/ActionForm";
import { When } from "@/components/admin/When";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatBytes } from "@/lib/vault";

export default async function AdminUser({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const user = await db.creator.findUnique({ where: { id }, omit: { passwordHash: true } });
  if (!user) notFound();
  const [files, usage] = await Promise.all([
    db.vaultItem.aggregate({ where: { creatorId: id }, _count: true, _sum: { size: true } }),
    db.usageDay.aggregate({ where: { creatorId: id }, _count: true, _sum: { ai: true } }),
  ]);
  const me = user.id === admin.id;
  const isAdmin = user.role === "admin";
  const hidden = <input type="hidden" name="id" value={user.id} />;
  const facts: [string, React.ReactNode][] = [
    ["Email", user.emailVerifiedAt ? "Confirmed" : "Not confirmed yet"],
    ["Joined", <When key="j" at={user.createdAt} />],
    ["Last active", <When key="s" at={user.lastSeenAt} time />],
    ["Days active", usage._count],
    ["AI requests", usage._sum.ai ?? 0],
    ["Media Vault", `${files._count} files, ${formatBytes(files._sum.size ?? 0)}`],
  ];

  return (
    <div className="space-y-6">
      <Link href="/dashboard/admin/users" className="inline-flex min-h-11 items-center text-sm font-bold text-(--pt)">← All users</Link>
      <section className="neu-in rounded-[28px] p-5">
        <h2 className="break-words text-2xl font-black">{user.displayName}{me && " (you)"}</h2>
        <p className="break-all text-sm font-semibold text-neutral-600">{user.email}</p>
        <p className="mt-1 flex flex-wrap gap-x-3 text-sm font-bold">
          {isAdmin && <span className="text-(--pt)">🛠️ Admin</span>}
          {user.pausedAt && <span className="text-red-700">⏸ Paused</span>}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          {facts.map(([k, v]) => <div key={k}><dt className="text-xs font-bold text-neutral-500">{k}</dt><dd className="font-bold">{v}</dd></div>)}
        </dl>
        {!user.emailVerifiedAt && <div className="mt-4"><ActionForm action={confirmUserEmail} button="Confirm their email for them" look="btn-secondary">{hidden}</ActionForm></div>}
      </section>

      <div className="grid items-start gap-6 sm:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 text-lg font-black">Name and email</h2>
          <ActionForm action={saveUser} button="Save">
            {hidden}
            <div><label className="label" htmlFor="displayName">Name</label><input className="input" id="displayName" name="displayName" defaultValue={user.displayName} required maxLength={80} autoComplete="off" /></div>
            <div><label className="label" htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" defaultValue={user.email} required autoComplete="off" /></div>
          </ActionForm>
        </section>

        <section className="card">
          <h2 className="text-lg font-black">Password</h2>
          <p className="mb-3 mt-1 text-sm text-neutral-600">Passwords are stored scrambled, so nobody can read them, not even you. You can give a new one.</p>
          <ActionForm action={sendUserReset} button="Email a link to choose a new one" pending="Sending…">{hidden}</ActionForm>
          {me ? (
            <p className="mt-4 text-sm font-semibold text-neutral-600">To change it with your current password, use <Link href="/dashboard/account" className="font-bold text-(--pt) underline">your Account page</Link>.</p>
          ) : (
            <details className="mt-3">
              <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold text-(--pt)">Or set one yourself</summary>
              <ActionForm action={setUserPassword} button="Set password" look="btn-secondary" clear>
                {hidden}
                <div><label className="label" htmlFor="password">New password</label><input className="input" id="password" name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></div>
                <p className="text-xs font-semibold text-neutral-500">They&apos;ll be signed out everywhere and need this one to get back in.</p>
              </ActionForm>
            </details>
          )}
        </section>
      </div>

      {!me && (
        <section className="card">
          <h2 className="mb-4 text-lg font-black">Account controls</h2>
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <AskFirst label="Sign out everywhere" title="Sign them out everywhere?" text="Every phone and computer they use will need to sign in again. Their password stays the same." action={signOutUser} button="Sign them out">{hidden}</AskFirst>
            {user.pausedAt ? (
              <AskFirst key="un" label="▶ Un-pause account" title="Let them back in?" text="They can sign in and use MyTapCut again. All their files are still there." action={pauseUser} button="Un-pause">{hidden}<input type="hidden" name="pause" value="no" /></AskFirst>
            ) : (
              <AskFirst key="p" label="⏸ Pause account" title="Pause this account?" text="They can't sign in or use anything until you un-pause it. Nothing is deleted." action={pauseUser} button="Pause">{hidden}<input type="hidden" name="pause" value="yes" /></AskFirst>
            )}
            {isAdmin ? (
              <AskFirst key="d" label="Remove admin role" title="Remove their admin role?" text="They keep their account but can't open this page any more." action={setUserRole} button="Remove admin role">{hidden}<input type="hidden" name="role" value="user" /></AskFirst>
            ) : (
              <AskFirst key="a" label="🛠️ Make admin" title="Make them an admin?" text="They'll control the whole site like you: every user, password and setting. Only do this for someone you fully trust." action={setUserRole} button="Make admin">{hidden}<input type="hidden" name="role" value="admin" /></AskFirst>
            )}
            {!isAdmin && (
              <AskFirst label="🗑 Delete account" title="Delete this account for good?" text={`This removes ${user.displayName}'s account and all ${files._count} files in their Media Vault. It can't be undone.`} action={deleteUser} button="Delete for good" pending="Deleting…">
                {hidden}
                <div><label className="label" htmlFor="typed">Type <span className="break-all">{user.email}</span> to confirm</label><input className="input" id="typed" name="typed" required autoComplete="off" autoCapitalize="none" /></div>
              </AskFirst>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
