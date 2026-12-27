"use client";

import { useEffect, useState } from "react";

const KEY = "mytapcut-notice-closed";

/** The admin's message to everyone (admin page → Settings). Closing it hides that message on this device. */
export function SiteNotice({ text }: { text: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let closed: string | null = null;
    try {
      closed = localStorage.getItem(KEY);
    } catch {} // storage blocked: just show it
    setShow(!!text && closed !== text);
  }, [text]);
  if (!show) return null;
  return (
    <div data-site-notice="" role="status" className="flex h-11 items-center justify-center gap-1 bg-(--g) pl-3 text-[13px] font-bold leading-tight text-(--pt)">
      <span className="line-clamp-2 min-w-0">📣 {text}</span>
      <button
        type="button"
        aria-label="Close this message"
        className="h-11 w-11 shrink-0 text-lg"
        onClick={() => {
          setShow(false);
          try {
            localStorage.setItem(KEY, text);
          } catch {}
        }}
      >
        ×
      </button>
    </div>
  );
}
