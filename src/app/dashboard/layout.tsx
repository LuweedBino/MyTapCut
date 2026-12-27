import Link from "next/link";
import { cookies } from "next/headers";
import { requireCreator } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { AppNav } from "@/components/AppNav";
import { HeaderMenu } from "@/components/HeaderMenu";
import { InstallApp } from "@/components/InstallApp";
import { NewVersion } from "@/components/NewVersion";
import { getSettings } from "@/lib/settings";
import { SiteNotice } from "@/components/SiteNotice";
import { ThemeToggle } from "@/components/ThemeToggle";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [creator, { notice }] = await Promise.all([requireCreator(), getSettings()]);
  const admin = creator.role === "admin";
  const dark = (await cookies()).get("tapshop_theme")?.value === "dark";
  return (
    <div data-dash-root className={`min-h-dvh [--hdr:40px] md:[--hdr:48px] [@media(max-height:520px)]:[--hdr:36px] has-[[data-new-version]]:[--note:44px] has-[[data-site-notice]]:[--note:44px] has-[[data-new-version]]:has-[[data-site-notice]]:[--note:88px] ${dark ? "tapshop-dark" : ""}`}>
      {/* One slim row. --hdr is its height; the editor fills exactly what's left (StudioFrame). */}
      <header className="sticky top-0 z-20 flex h-[var(--hdr)] items-center gap-3 bg-(--g) px-2 shadow-[0_3px_10px_var(--lo)] md:px-5">
        <AppNav />
        <HeaderMenu wide={admin}>
          <InstallApp className="neu-up rounded-full px-4 py-2.5 text-left" />
          <ThemeToggle initialDark={dark} />
          <Link href="/dashboard/account" className="neu-up rounded-full px-4 py-2.5">👤 Account</Link>
          {admin && <Link href="/dashboard/admin" className="neu-up rounded-full px-4 py-2.5">🛠️ Admin</Link>}
          <form action={logout}>
            <button className="neu-up w-full rounded-full px-4 py-2.5 text-left">Sign out</button>
          </form>
        </HeaderMenu>
        <div className={`ml-auto hidden items-center gap-3 ${admin ? "lg:flex" : "md:flex"}`}>
          <InstallApp className="text-[13px] font-bold text-neutral-600 hover:text-(--pt)" />
          <ThemeToggle initialDark={dark} />
          <Link href="/dashboard/account" className="text-[13px] font-bold text-neutral-600 hover:text-(--pt)">👤 Account</Link>
          {admin && <Link href="/dashboard/admin" className="text-[13px] font-bold text-neutral-600 hover:text-(--pt)">🛠️ Admin</Link>}
          <form action={logout}>
            <button className="text-[13px] font-bold text-neutral-600 hover:text-(--pt)">Sign out</button>
          </form>
        </div>
      </header>
      {/* Each takes 44 px of --note while it shows; the editor gives that up, so nothing gets covered. */}
      <NewVersion />
      <SiteNotice text={notice} />
      <main className="min-w-0 px-2 py-2 has-[[data-editor-open]]:p-0 md:px-4 md:has-[[data-editor-open]]:p-2 [@media(max-height:520px)]:has-[[data-editor-open]]:p-0">{children}</main>
    </div>
  );
}
