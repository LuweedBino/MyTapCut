import Link from "next/link";
import { cookies } from "next/headers";
import { requireCreator } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { AppNav } from "@/components/AppNav";
import { ThemeToggle } from "@/components/ThemeToggle";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireCreator();
  const dark = (await cookies()).get("tapshop_theme")?.value === "dark";
  return (
    <div data-dash-root className={`min-h-dvh ${dark ? "tapshop-dark" : ""}`}>
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-neutral-200 bg-white/90 px-3 py-2 backdrop-blur md:px-5">
        <Link href="/dashboard/studio" className="text-lg font-black tracking-tight">MyTapCut</Link>
        <AppNav />
        <div className="ml-auto flex items-center gap-3">
          <ThemeToggle initialDark={dark} />
          <Link href="/dashboard/account" className="text-xs font-semibold text-neutral-600 hover:text-neutral-900">👤 Account</Link>
          <form action={logout}>
            <button className="text-xs text-neutral-500">Sign out</button>
          </form>
        </div>
      </header>
      <main className="min-w-0 px-2 py-2 md:px-4">{children}</main>
    </div>
  );
}
