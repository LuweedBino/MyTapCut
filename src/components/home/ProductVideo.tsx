"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./home.module.css";

const EACH = 2; // seconds per shot
const LOOKS = [styles.capPop, styles.capBox, styles.capLoud, styles.capSoft];

/**
 * The machine's finished video: four real shots of the product (/home/v-<name>.mp4), with a new caption in a new style
 * on every cut. It loads while the machine is "building", then plays from the start, only while it's on screen.
 */
export function ProductVideo({ name, words, look, captions, playing }: { name: string; words: string[]; look: number; captions: boolean; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [shot, setShot] = useState(0);
  useEffect(() => {
    const v = ref.current;
    if (!v || !playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const follow = () => {
      setShot(Math.min(words.length - 1, Math.floor(v.currentTime / EACH + 0.02)));
      frame = requestAnimationFrame(follow);
    };
    const o = new IntersectionObserver((e) => {
      cancelAnimationFrame(frame);
      if (!e[e.length - 1].isIntersecting) return v.pause();
      v.play().catch(() => {});
      follow();
    });
    v.currentTime = 0;
    o.observe(v);
    return () => { o.disconnect(); cancelAnimationFrame(frame); v.pause(); };
  }, [playing, words]);

  return (
    <>
      <video ref={ref} className={styles.fill} src={`/home/v-${name}.mp4`} poster={`/home/v-${name}.webp`} muted loop playsInline preload="auto" aria-hidden="true" />
      {playing && captions && (
        <p key={shot} className={`${styles.cap} ${LOOKS[(shot + look) % LOOKS.length]}`}>
          <span>
            {words[shot].split(" ").map((w, i) => <span key={i} style={{ "--n": i } as CSSProperties}>{w} </span>)}
          </span>
        </p>
      )}
    </>
  );
}
