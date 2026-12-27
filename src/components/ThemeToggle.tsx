"use client";

import { useState } from "react";

// Dashboard light/dark switch. The choice is kept in a cookie so the server renders the
// right theme on the next visit without a flash.
export function ThemeToggle({ initialDark }: { initialDark: boolean }) {
  const [dark, setDark] = useState(initialDark);
  function toggle() {
    // Read the page itself: the layout renders one switch for phones and one for desktop.
    const root = document.querySelector("[data-dash-root]");
    const next = !root?.classList.contains("tapshop-dark");
    setDark(next);
    root?.classList.toggle("tapshop-dark", next);
    document.cookie = `tapshop_theme=${next ? "dark" : "light"}; path=/; max-age=31536000; samesite=lax`;
  }
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={toggle}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="neu-up inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-bold text-neutral-700 max-md:py-2.5"
    >
      <span aria-hidden="true">{dark ? "☀" : "☾"}</span>
      <span>{dark ? "Dark mode" : "Light mode"}</span>
      <span aria-hidden="true" className={`flex h-[18px] w-[30px] items-center rounded-full p-[2px] transition-colors ${dark ? "bg-(--p)" : "neu-in"}`}>
        <span className={`h-[14px] w-[14px] rounded-full bg-white shadow-md transition-transform ${dark ? "translate-x-[12px]" : ""}`} />
      </span>
    </button>
  );
}
