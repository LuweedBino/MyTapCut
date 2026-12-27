"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
type Shared = { event: InstallEvent | null; installed: boolean };

// The browser offers its install box once, early on, so it's kept here for every button on the page.
const state: Shared = { event: null, installed: false };
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());
let started = false;

function start() {
  if (started) return;
  started = true;
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    state.event = e as InstallEvent;
    tell();
  });
  window.addEventListener("appinstalled", () => {
    state.event = null;
    state.installed = true;
    tell();
  });
}

function howTo() {
  const ua = navigator.userAgent;
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (apple) return ["Tap the Share button (the square with an arrow pointing up).", "Scroll down and tap Add to Home Screen.", "Tap Add. MyTapCut is now on your home screen."];
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Edg/.test(ua)) return ["In the menu at the top, click File.", "Click Add to Dock.", "Click Add. MyTapCut is now in your Dock."];
  if (/Android/.test(ua)) return ["Tap the ⋮ menu in your browser.", "Tap Install app or Add to Home screen.", "Tap Install. MyTapCut is now on your home screen."];
  return ["Open this page in Chrome or Edge.", "Click the install icon at the right end of the address bar.", "Click Install. MyTapCut opens in its own window."];
}

/** "Install app": uses the browser's own install box when there is one, else shows the steps. Hidden once installed. */
export function InstallApp({ className }: { className?: string }) {
  const [, redraw] = useState(0);
  const [show, setShow] = useState(false);
  const [steps, setSteps] = useState<string[] | null>(null);
  useEffect(() => {
    start();
    const app = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setShow(!app);
    const f = () => redraw((n) => n + 1);
    listeners.add(f);
    return () => void listeners.delete(f);
  }, []);
  async function install() {
    const e = state.event;
    if (!e) return setSteps(howTo());
    state.event = null;
    await e.prompt();
    if ((await e.userChoice).outcome !== "accepted") tell();
  }
  if (!show || state.installed) return null;
  return (
    <>
      <button type="button" onClick={install} className={className}>📲 Install app</button>
      {steps && (
        <div className="fixed inset-0 z-50 flex h-dvh items-center justify-center bg-[var(--veil,#3b1a248c)] p-4" onClick={() => setSteps(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-[30px] neu-pop p-6 text-left text-neutral-900">
            <h2 id="install-title" className="text-xl font-black">📲 Put MyTapCut on this device</h2>
            <ol className="mt-3 grid gap-3 text-sm font-medium">
              {steps.map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-(--p) text-xs font-black text-white">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <button type="button" className="btn mt-5 w-full" onClick={() => setSteps(null)}>Got it</button>
          </div>
        </div>
      )}
    </>
  );
}
