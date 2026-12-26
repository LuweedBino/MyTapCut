"use client";

import { useEffect, useRef, useState } from "react";
import { LoopVideo } from "./LoopVideo";
import { useTicker } from "./useTicker";
import styles from "./home.module.css";

const CUTS = [
  { clip: "creator", words: ["My whole", "morning routine", "is two drops."] },
  { clip: "serum", words: ["Light,", "not sticky,", "takes seconds."] },
];
const EACH = 0.9; // seconds per caption

/** The example's finished video: both clips cut together with captions, playing on a loop while it's on screen. */
export function Finished() {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!box.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const o = new IntersectionObserver((e) => setOn(e[e.length - 1].isIntersecting));
    o.observe(box.current);
    return () => o.disconnect();
  }, []);
  useTicker(on, (dt) => setT((v) => (v + dt) % (EACH * 6)));
  const n = Math.floor(t / EACH), cut = CUTS[Math.floor(n / 3)];
  return (
    <div ref={box} className={styles.finished} role="img" aria-label="The finished example video, with captions">
      {CUTS.map((c) => <div key={c.clip} className={styles.fill} hidden={c !== cut}><LoopVideo name={c.clip} className={styles.fill} /></div>)}
      <p className={styles.caption}>{cut.words[n % 3]}</p>
      <span className={styles.bars}><i /><i /><i /><i /></span>
    </div>
  );
}
