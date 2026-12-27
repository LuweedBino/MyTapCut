import { When } from "@/components/admin/When";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminHistory() {
  await requireAdmin();
  const lines = await db.adminLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <section>
      <h2 className="text-xl font-black">What admins did</h2>
      <p className="mt-1 text-sm text-neutral-600">The latest 200 changes made from this page. Passwords are never written here.</p>
      <ul className="neu-in mt-4 divide-y divide-neutral-200 rounded-[28px] px-5 py-2">
        {lines.map((l) => (
          <li key={l.id} className="py-3 text-sm">
            <b>{l.action}</b>
            {l.target && <span className="block break-words text-neutral-600">{l.target}</span>}
            <span className="block text-xs font-semibold text-neutral-500">{l.adminName} · <When at={l.createdAt} time /></span>
          </li>
        ))}
        {!lines.length && <li className="py-3 text-sm text-neutral-600">Nothing yet.</li>}
      </ul>
    </section>
  );
}
