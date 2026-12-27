"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["", "📊 Overview"],
  ["/users", "👥 Users"],
  ["/settings", "⚙️ Settings"],
  ["/history", "🕘 History"],
] as const;

export function AdminTabs() {
  const path = usePathname().replace("/dashboard/admin", "");
  return (
    <nav aria-label="Admin tools" className="mt-5 grid grid-cols-2 gap-3 text-sm font-bold sm:grid-cols-4">
      {TABS.map(([to, label]) => {
        const on = to ? path.startsWith(to) : !path;
        return (
          <Link key={to} href={`/dashboard/admin${to}`} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center justify-center rounded-full px-3 ${on ? "neu-on" : "neu-up"}`}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
