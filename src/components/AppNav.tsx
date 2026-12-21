"use client";

import { usePathname, useRouter } from "next/navigation";

// On the editor page these switch views without reloading the editor (StudioFrame listens for
// mytapcut:view). From any other page (like Account) they go to the editor page first.
export function AppNav() {
  const path = usePathname();
  const router = useRouter();
  const onEditor = path === "/dashboard/studio";
  const go = (to: "start" | "vault") => {
    if (onEditor) window.dispatchEvent(new CustomEvent("mytapcut:view", { detail: to }));
    else router.push(to === "vault" ? "/dashboard/studio?view=vault" : "/dashboard/studio");
  };
  return (
    <nav className="flex items-center gap-1 text-sm font-semibold">
      <button type="button" onClick={() => go("start")} title="Back to the start page" className="mr-2 text-lg font-black tracking-tight">MyTapCut</button>
      <button type="button" onClick={() => go("start")} className="rounded-lg px-3 py-1.5 hover:bg-neutral-100">⌂ Start</button>
      <button type="button" onClick={() => go("vault")} className="rounded-lg px-3 py-1.5 hover:bg-neutral-100">🗄️ Media Vault</button>
    </nav>
  );
}
