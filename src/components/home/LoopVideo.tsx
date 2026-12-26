"use client";

import { useEffect, useRef } from "react";

/** A silent looping clip from /home that only loads and plays while it's on screen, and stays still for reduced motion. */
export function LoopVideo({ name, className }: { name: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const o = new IntersectionObserver((e) => {
      if (e[e.length - 1].isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { rootMargin: "120px" });
    o.observe(v);
    return () => o.disconnect();
  }, []);
  return <video ref={ref} className={className} src={`/home/${name}.mp4`} poster={`/home/${name}.webp`} muted loop playsInline preload="none" aria-hidden="true" />;
}
