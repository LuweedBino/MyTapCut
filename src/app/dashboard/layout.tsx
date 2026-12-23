import Link from "next/link";
import { cookies } from "next/headers";
import { requireCreator } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { AppNav } from "@/components/AppNav";
import { HeaderMenu } from "@/components/HeaderMenu";
import { InstallApp } from "@/components/InstallApp";
import { NewVersion } from "@/components/NewVersion";
import { ThemeToggle } from "@/components/ThemeToggle";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireCreator();
  const dark = (await cookies()).get("tapshop_theme")?.value === "dark";
  return (
    <div data-dash-root className={`min-h-dvh [--hdr:40px] md:[--hdr:48px] [@media(max-height:520px)]:[--hdr:36px] has-[[data-new-version]]:[--note:44px] ${dark ? "tapshop-dark" : ""}`}>
      {/* One slim row. --hdr is its height; the editor fills exactly what's left (StudioFrame). */}
      <header className="sticky top-0 z-20 flex h-[var(--hdr)] items-center gap-3 border-b border-neutral-200 bg-white/90 px-2 backdrop-blur md:px-5">
        <AppNav />
        <HeaderMenu>
          <InstallApp className="rounded-lg px-2 py-2 text-left hover:bg-neutral-100" />
          <ThemeToggle initialDark={dark} />
          <Link href="/dashboard/account" className="rounded-lg px-2 py-2 hover:bg-neutral-100">👤 Account</Link>
          <form action={logout}>
            <button className="w-full rounded-lg px-2 py-2 text-left hover:bg-neutral-100">Sign out</button>
          </form>
        </HeaderMenu>
        <div className="ml-auto hidden items-center gap-3 md:flex">
          <InstallApp className="text-xs font-semibold text-neutral-600 hover:text-neutral-900" />
          <ThemeToggle initialDark={dark} />
          <Link href="/dashboard/account" className="text-xs font-semibold text-neutral-600 hover:text-neutral-900">👤 Account</Link>
          <form action={logout}>
            <button className="text-xs text-neutral-500">Sign out</button>
          </form>
        </div>
      </header>
      {/* Takes --note of height while it shows; the editor gives that up, so nothing gets covered. */}
      <NewVersion />
      <main className="min-w-0 px-2 py-2 has-[[data-editor-open]]:p-0 md:px-4 md:has-[[data-editor-open]]:p-2 [@media(max-height:520px)]:has-[[data-editor-open]]:p-0">{children}</main>
    </div>
  );
}
