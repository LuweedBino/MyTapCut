"use client";

import { useEffect, useRef, useState } from "react";

const MINE = process.env.NEXT_PUBLIC_BUILD ?? "";
const EVERY = 5 * 60_000; // while the page is on screen
const GAP = 30_000; // coming back to the tab checks again, but not more often than this
const LATER = 60 * 60_000;

type Editor = Window & {
  veSaveNow?: () => Promise<{ ok: boolean }>;
  veHeld?: () => string;
  veLeaving?: boolean;
};

function editor() {
  try {
    return (document.querySelector<HTMLIFrameElement>("iframe[title='MyTapCut video editor']")?.contentWindow as Editor | null) ?? null;
  } catch {
    return null;
  }
}

/** "New version ready" with a Refresh button, for tabs left open while a new version went live. Refresh saves the video first. */
export function NewVersion() {
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  // Why refreshing now would lose something. `force` offers to refresh anyway.
  const [stop, setStop] = useState<{ title: string; text: string; force: boolean } | null>(null);
  const quietUntil = useRef(0);

  useEffect(() => {
    if (!MINE) return;
    let last = 0;
    async function check() {
      if (document.visibilityState !== "visible" || Date.now() - last < GAP || Date.now() < quietUntil.current) return;
      last = Date.now();
      try {
        const res = await fetch("/api/version", { cache: "no-store" });
        const { build } = (await res.json()) as { build?: unknown };
        if (res.ok && typeof build === "string" && build) setReady(build !== MINE);
      } catch {} // offline: the next check tries again
    }
    check();
    const timer = setInterval(check, EVERY);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, []);

  function reload() {
    const ed = editor();
    if (ed) ed.veLeaving = true; // the video is stored, so skip the browser's "Leave site?" box
    window.location.reload();
  }

  async function refresh(force = false) {
    setStop(null);
    if (document.querySelector("[data-saving]")) {
      setStop({ title: "Still saving your files", text: "Wait until they're in your Media Vault, then tap Refresh again.", force: false });
      return;
    }
    const ed = editor();
    const held = force ? "" : (ed?.veHeld?.() ?? "");
    if (held === "export") {
      setStop({ title: "Your video is still saving", text: "Wait until it's finished, then tap Refresh again.", force: false });
      return;
    }
    if (held) {
      setStop({ title: "Refresh now?", text: held, force: true });
      return;
    }
    setSaving(true);
    const saved = await (ed?.veSaveNow?.() ?? Promise.resolve({ ok: true })).catch(() => ({ ok: false }));
    if (saved.ok) return reload();
    setSaving(false);
    setStop({ title: "Your video couldn't be saved", text: "Nothing was refreshed. Tap Save in the editor to keep a copy, then refresh the page yourself.", force: false });
  }

  if (!ready) return null;
  return (
    <>
      <div data-new-version="" role="status" className="sticky top-[var(--hdr)] z-20 flex h-[var(--note)] items-center justify-center gap-1 bg-neutral-900 px-2 text-sm text-white">
        <span className="mr-2 min-w-0 truncate font-semibold">✨ New version ready</span>
        <button type="button" disabled={saving} onClick={() => refresh()} className="flex h-11 items-center disabled:opacity-60">
          <span className="rounded-lg bg-white px-3 py-1.5 font-bold text-neutral-900">{saving ? "Saving…" : "Refresh"}</span>
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => {
            quietUntil.current = Date.now() + LATER;
            setReady(false);
          }}
          className="h-11 px-3 font-semibold opacity-80 disabled:opacity-40"
        >
          Later
        </button>
      </div>
      {stop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setStop(null)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="new-version-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h2 id="new-version-title" className="text-lg font-bold">{stop.title}</h2>
            <p className="mt-1 text-sm text-neutral-600">{stop.text}</p>
            <div className={`mt-5 grid gap-2 ${stop.force ? "grid-cols-2" : ""}`}>
              <button type="button" autoFocus className={stop.force ? "btn-secondary" : "btn"} onClick={() => setStop(null)}>{stop.force ? "Not yet" : "OK"}</button>
              {stop.force && <button type="button" className="btn" onClick={() => refresh(true)}>Refresh</button>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
