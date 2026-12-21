"use client";

// Switches between the editor and the Media Vault without reloading the editor (StudioFrame listens).
export function AppNav() {
  const go = (to: "studio" | "vault") => window.dispatchEvent(new CustomEvent("mytapcut:view", { detail: to }));
  return (
    <nav className="flex items-center gap-1 text-sm font-semibold">
      <button type="button" onClick={() => go("studio")} className="rounded-lg px-3 py-1.5 hover:bg-neutral-100">🎬 Editor</button>
      <button type="button" onClick={() => go("vault")} className="rounded-lg px-3 py-1.5 hover:bg-neutral-100">🗄️ Media Vault</button>
    </nav>
  );
}
