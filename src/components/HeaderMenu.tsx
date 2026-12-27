"use client";

import { useEffect, useRef } from "react";

// Phones: the light/dark switch, Account and Sign out live behind ☰ so the header stays one slim row.
export function HeaderMenu({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) box.current?.removeAttribute("open");
    };
    // A tap inside the editor lands in its iframe, which only shows up here as this page losing focus.
    const blur = () => box.current?.removeAttribute("open");
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    window.addEventListener("blur", blur);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
      window.removeEventListener("blur", blur);
    };
  }, []);
  return (
    <details ref={box} className="relative ml-auto md:hidden">
      <summary aria-label="Menu" className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full text-lg [&::-webkit-details-marker]:hidden">☰</summary>
      <div className="absolute right-0 top-full z-30 mt-1 flex w-60 flex-col items-stretch gap-3 rounded-[26px] neu-pop p-4 text-sm font-bold">{children}</div>
    </details>
  );
}
