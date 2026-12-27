"use client";

import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";

// On the editor page these switch views without reloading the editor (StudioFrame listens for
// mytapcut:view). From any other page (like Account) they go to the editor page first.
// Phones show just the icons, so the whole header is one slim row.
export function AppNav() {
  const path = usePathname();
  const router = useRouter();
  const onEditor = path === "/dashboard/studio";
  const go = (to: "start" | "vault") => {
    if (onEditor) window.dispatchEvent(new CustomEvent("mytapcut:view", { detail: to }));
    else router.push(to === "vault" ? "/dashboard/studio?view=vault" : "/dashboard/studio");
  };
  const link = "flex h-9 min-w-9 items-center justify-center gap-1 rounded-full px-2 hover:text-(--pt) md:px-3";
  return (
    <nav className="flex items-center gap-0.5 text-sm font-bold">
      <button type="button" onClick={() => go("start")} title="Back to the start page" className="mr-1 flex h-9 items-center gap-1.5 text-base font-black tracking-tight md:mr-2 md:text-lg"><Logo size={24} />MyTapCut</button>
      <button type="button" onClick={() => go("start")} aria-label="Start" title="Start" className={link}><span aria-hidden="true">⌂</span><span className="hidden md:inline">Start</span></button>
      <button type="button" onClick={() => go("vault")} aria-label="Media Vault" title="Media Vault" className={link}><span aria-hidden="true">🗄️</span><span className="hidden md:inline">Media Vault</span></button>
    </nav>
  );
}
