import { useEffect, useRef } from "react";

/** Calls fn(seconds since the last call) about ten times a second while `on`. */
export function useTicker(on: boolean, fn: (dt: number) => void) {
  const latest = useRef(fn);
  useEffect(() => { latest.current = fn; });
  useEffect(() => {
    if (!on) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      latest.current(Math.min(0.3, (now - last) / 1000));
      last = now;
    }, 100);
    return () => clearInterval(id);
  }, [on]);
}

/** The 3, 2, 1, GO before both try-outs record: what to show `t` seconds in, or null once it's over. */
export const COUNT_STEP = 0.8;
export const countdown = (t: number) => (t < COUNT_STEP * 3 ? String(3 - Math.floor(t / COUNT_STEP)) : t < COUNT_STEP * 3 + 0.5 ? "GO" : null);
export const clock = (t: number) => `0:${String(Math.floor(t)).padStart(2, "0")}`;
