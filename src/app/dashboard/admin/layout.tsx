import { requireAdmin } from "@/lib/auth";
import { AdminTabs } from "@/components/admin/AdminTabs";

export const metadata = { title: "Admin · MyTapCut" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-4xl px-2 py-6">
      <h1 className="text-[34px] font-black leading-none tracking-tighter">Admin</h1>
      <p className="mt-2 text-[15px] font-semibold text-neutral-500">Your controls for the whole website. Only admins can see this.</p>
      <AdminTabs />
      <div className="mt-7">{children}</div>
    </div>
  );
}
