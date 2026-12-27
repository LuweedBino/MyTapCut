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
// styles; here there are none, so it gets the same soft look from the site's own colours.
const SOFT = `#voDialog{margin:auto;--ts-pink:var(--p);background:var(--g);color:var(--ink);border:0;border-radius:28px;font-family:inherit;--ts-pt:var(--pt)}
#voDialog h2{font-weight:900}
#voDialog input[type=range],#voDialog input[type=checkbox]{accent-color:var(--p)}
#voDialog::backdrop{background:#3b1a248c}
#voDialog button{min-height:44px;padding:8px 16px;border-radius:999px;border:0;background:var(--g);box-shadow:var(--sm);color:var(--ink);font:800 15px var(--font-sans);cursor:pointer}
#voDialog button.primary{background:linear-gradient(145deg,#f0246c,#cf0c50);color:#fff}
#voDialog button:disabled{opacity:.5}
#voDialog .vo-prompter{background:#1d1117;border-radius:24px}
#voDialog .vo-prompter button{min-height:0;background:#3a2630;box-shadow:none;color:#fff}
#voDialog #voTip{--vo-bg:var(--g);color:var(--ink);border-radius:24px;font-family:inherit}
#voDialog #voTip ul{list-style:disc}
#voDialog #voTip button:not(.vo-ok){background:var(--g);color:var(--ink);border:0;font-family:inherit}
#voDialog select,#voDialog input:not([type=range]):not([type=checkbox]),#voDialog textarea{background:var(--g);color:var(--ink);border:0;box-shadow:var(--in);border-radius:14px;padding:8px 12px}`;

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
    <main className="mx-auto min-h-dvh max-w-2xl px-4 pb-10 pt-5">
      <style>{SOFT}</style>
      <p className="text-xs font-bold uppercase tracking-wide text-(--pt)">📱 Record on my phone</p>
      <h1 className="mt-2 text-2xl font-bold">🎙️ Your voiceover</h1>
      <p className="mt-1 text-neutral-600">
        {scenes.length} scenes{total ? ` · about ${Math.round(total)} seconds` : ""}. Your script scrolls on screen while you read it out loud.
      </p>

      <ol className="mt-4 space-y-4">
        {scenes.map((s, j) => (
          <li key={j} className="neu-card rounded-3xl p-4">
            <p className="text-xs font-bold text-(--pt)">
              Scene {j + 1}
              {s.label ? ` · ${s.label}` : ""}
            </p>
            <p className="mt-1">{s.vline || <span className="text-neutral-600">(no words)</span>}</p>
          </li>
        ))}
      </ol>

      {note ? <p className="mt-4 rounded-2xl border border-amber-500 bg-amber-50 p-3 text-sm font-semibold">{note}</p> : null}

      {state.kind === "sending" ? (
        <div className="mt-6 neu-card rounded-3xl p-4">
          <p className="font-bold">📤 Sending to your computer… {state.percent}%</p>
          <div className="mt-3 h-3 neu-in overflow-hidden rounded-full">
            <div className="h-full rounded-full bg-(--p) transition-all" style={{ width: `${state.percent}%` }} />
          </div>
          <p className="mt-2 text-sm text-neutral-600">Keep this page open until it&apos;s done.</p>
        </div>
      ) : state.kind === "sent" ? (
        <div className="mt-6 rounded-3xl border-2 border-green-600 bg-green-50 p-4">
          <p className="text-lg font-bold">✅ Sent! Your voiceover is on your computer now.</p>
          <p className="mt-1 text-sm text-neutral-600">
            {state.dur ? `${state.dur.toFixed(1)} seconds. ` : ""}It&apos;s also saved in your Media Vault, in “📱 Phone takes”. Go back to your computer and tap Next.
          </p>
          <button type="button" onClick={open} className="mt-4 w-full btn-secondary py-3">
            ↺ Record it again
          </button>
        </div>
      ) : (
        <>
          {state.kind === "error" ? <p className="mt-6 rounded-2xl border border-red-500 bg-red-50 p-3 font-semibold">⚠️ {state.message}</p> : null}
          {ready === "none" ? (
            <p className="mt-6 rounded-2xl border border-amber-500 bg-amber-50 p-3 font-semibold">This browser can&apos;t record here. Try Chrome or Safari on your phone.</p>
          ) : (
            <button type="button" onClick={open} disabled={ready !== "ready"} className="mt-6 btn w-full py-5 text-xl font-black">
              {ready === "ready" ? "🎙️ Open the teleprompter" : "Getting the teleprompter ready…"}
            </button>
          )}
          <p className="mt-2 text-center text-sm text-neutral-600">Record, listen back, then tap ✓ Use this take. It goes straight to your computer.</p>
        </>
      )}
    </main>
  );
}
