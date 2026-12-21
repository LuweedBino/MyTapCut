"use client";

import { useEffect, useRef, useState } from "react";
import type { ShootScene } from "@/lib/phoneShoot";
import { uploadFile } from "@/lib/upload";

type Take = { file: File; marks: number[]; dur: number };
type Recorder = (script: { scenes: object[] }, opts: { onTake: (t: Take) => void; onLength: (i: number, secs: number) => void }) => void;
type State = { kind: "idle" } | { kind: "sending"; percent: number } | { kind: "sent"; dur: number } | { kind: "error"; message: string };
declare global {
  interface Window {
    veVoiceover?: Recorder;
    toast?: (t: string) => void;
  }
}

// Inside the editor the teleprompter's box, buttons and boxes get their colours from the editor's own
// styles; here there are none, so it gets the editor's dark look.
const DARK = `#voDialog{background:#17171c;color:#eeeef2;border:1px solid #3e3e47;border-radius:16px;color-scheme:dark;font-family:system-ui,sans-serif}
#voDialog::backdrop{background:#000b}
#voDialog button{min-height:40px;padding:8px 14px;border-radius:12px;border:1px solid #3e3e47;background:#1e1e24;color:#eeeef2;font:600 15px system-ui,sans-serif;cursor:pointer}
#voDialog button.primary{background:#ec4899;border-color:#ec4899;color:#fff}
#voDialog button:disabled{opacity:.5}
#voDialog select,#voDialog input,#voDialog textarea{background:#1e1e24;color:#eeeef2;border:1px solid #3e3e47;border-radius:8px;padding:6px 8px}`;

// "Record on my phone" for Build My Video's Voice step: the Video Editor's own teleprompter
// (video-voiceover.js, served by the shoot's /script route) records the voiceover here, and the take,
// with the moment each scene started, goes to the computer through the Vault.
export function PhoneVoice({ id, scenes }: { id: string; scenes: ShootScene[] }) {
  const [ready, setReady] = useState<"loading" | "ready" | "none">("loading");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [note, setNote] = useState("");
  const lens = useRef<Record<string, number>>({});
  const total = scenes.reduce((a, s) => a + (s.vsecs || 0), 0);

  useEffect(() => {
    window.toast = setNote;
    if (window.veVoiceover) return setReady("ready");
    if (!navigator.mediaDevices?.getUserMedia || !("MediaRecorder" in window)) return setReady("none");
    const tag = document.createElement("script");
    tag.src = `/api/phone-film/${id}/script/voiceover`;
    tag.onload = () => setReady(window.veVoiceover ? "ready" : "none");
    tag.onerror = () => setReady("none");
    document.body.appendChild(tag);
  }, [id]);

  function open() {
    if (!window.veVoiceover) return;
    setNote("");
    window.veVoiceover(
      { scenes: scenes.map((s) => ({ sectionType: s.label, durationSeconds: s.vsecs, voiceoverLine: s.vline, onScreenText: "" })) },
      { onTake: (t) => void send(t), onLength: (i, secs) => (lens.current[String(i)] = secs) },
    );
  }

  async function send(t: Take) {
    setState({ kind: "sending", percent: 0 });
    try {
      const ext = t.file.name.match(/\.[a-z0-9]{2,5}$/i)?.[0] ?? ".wav";
      const name = `Voiceover ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).replace(/[^\w ]/g, "")}${ext}`;
      const file = new File([t.file], name, { type: t.file.type || "audio/wav" });
      const key = await uploadFile(file, "private", (percent) => setState({ kind: "sending", percent }), {
        start: `/api/phone-film/${id}/upload`,
        blob: `/api/phone-film/${id}/blob`,
        extra: { kind: "voice" },
      });
      const res = await fetch(`/api/phone-film/${id}/done`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "voice",
          scene: -1,
          key,
          name,
          contentType: file.type,
          size: file.size,
          meta: { marks: t.marks.slice(0, 30).map((m) => Math.max(0, m)), dur: t.dur || 0, lens: lens.current },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Couldn't send it. Please try again.");
      setState({ kind: "sent", dur: t.dur || 0 });
    } catch (e) {
      setState({ kind: "error", message: e instanceof Error ? e.message : "Couldn't send it. Please try again." });
    }
  }

  return (
    <main className="min-h-dvh bg-[#0e0e11] px-4 pb-10 pt-5 text-white">
      <style>{DARK}</style>
      <p className="text-xs font-bold uppercase tracking-wide text-pink-400">📱 Record on my phone</p>
      <h1 className="mt-2 text-2xl font-bold">🎙️ Your voiceover</h1>
      <p className="mt-1 text-white/70">
        {scenes.length} scenes{total ? ` · about ${Math.round(total)} seconds` : ""}. Your script scrolls on screen while you read it out loud.
      </p>

      <ol className="mt-4 space-y-2">
        {scenes.map((s, j) => (
          <li key={j} className="rounded-2xl border border-white/10 p-3">
            <p className="text-xs font-bold text-pink-400">
              Scene {j + 1}
              {s.label ? ` · ${s.label}` : ""}
            </p>
            <p className="mt-1">{s.vline || <span className="text-white/50">(no words)</span>}</p>
          </li>
        ))}
      </ol>

      {note ? <p className="mt-4 rounded-2xl border border-amber-400 bg-amber-400/10 p-3 text-sm font-semibold">{note}</p> : null}

      {state.kind === "sending" ? (
        <div className="mt-6 rounded-2xl border border-white/15 p-4">
          <p className="font-bold">📤 Sending to your computer… {state.percent}%</p>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-500 transition-all" style={{ width: `${state.percent}%` }} />
          </div>
          <p className="mt-2 text-sm text-white/60">Keep this page open until it&apos;s done.</p>
        </div>
      ) : state.kind === "sent" ? (
        <div className="mt-6 rounded-2xl border-2 border-green-500 bg-green-500/10 p-4">
          <p className="text-lg font-bold">✅ Sent! Your voiceover is on your computer now.</p>
          <p className="mt-1 text-sm text-white/70">
            {state.dur ? `${state.dur.toFixed(1)} seconds. ` : ""}It&apos;s also saved in your Media Vault, in “📱 Phone takes”. Go back to your computer and tap Next.
          </p>
          <button type="button" onClick={open} className="mt-4 w-full rounded-2xl border-2 border-pink-500 py-3 font-bold text-pink-400">
            ↺ Record it again
          </button>
        </div>
      ) : (
        <>
          {state.kind === "error" ? <p className="mt-6 rounded-2xl border border-red-500 bg-red-500/10 p-3 font-semibold">⚠️ {state.message}</p> : null}
          {ready === "none" ? (
            <p className="mt-6 rounded-2xl border border-amber-400 bg-amber-400/10 p-3 font-semibold">This browser can&apos;t record here. Try Chrome or Safari on your phone.</p>
          ) : (
            <button type="button" onClick={open} disabled={ready !== "ready"} className="mt-6 w-full rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 py-5 text-xl font-bold shadow-lg disabled:opacity-60">
              {ready === "ready" ? "🎙️ Open the teleprompter" : "Getting the teleprompter ready…"}
            </button>
          )}
          <p className="mt-2 text-center text-sm text-white/60">Record, listen back, then tap ✓ Use this take. It goes straight to your computer.</p>
        </>
      )}
    </main>
  );
}
