"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { LoopVideo } from "./LoopVideo";
import styles from "./home.module.css";

const PRODUCTS = [
  { id: "serum", name: "Skin care", lines: ["Two drops. That’s my whole routine.", "Press one drop into each cheek."], caption: "Two drops and done" },
  { id: "coffee", name: "Iced coffee", lines: ["I stopped buying this every morning.", "Pour slowly so the layers show."], caption: "Made this at home" },
  { id: "headphones", name: "Headphones", lines: ["My flatmate is singing right now.", "Put them on and nod along."], caption: "Can’t hear a thing" },
  { id: "lipstick", name: "Make-up", lines: ["I ate noodles in this.", "Show the clean glass."], caption: "Still on. Somehow" },
  { id: "candle", name: "Home", lines: ["One candle, whole new room.", "Light it and pull back slowly."], caption: "Cosy in one match" },
];
const LENGTHS = [{ label: "15 s", turn: -70 }, { label: "30 s", turn: 0 }, { label: "60 s", turn: 70 }];
const LABELS = ["Build it", "Writing", "Cutting", "Adding music", "Build again"];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The toy video machine at the top: pick a product, press the big button, and a small video gets "built". */
export function Machine() {
  const [at, setAt] = useState(0);
  const [stage, setStage] = useState(0); // an index in LABELS
  const [typed, setTyped] = useState(["", ""]);
  const [length, setLength] = useState(0);
  const [captions, setCaptions] = useState(true);
  const [music, setMusic] = useState(true);
  const run = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null);
  const product = PRODUCTS[at];

  function pick(i: number) {
    run.current++;
    setAt(i);
    setStage(0);
  }
  async function build() {
    const mine = ++run.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [a, b] = PRODUCTS[at].lines;
    setTyped(still ? [a, b] : ["", ""]);
    setStage(1);
    for (let k = 1; !still && k <= a.length + b.length; k++) {
      setTyped([a.slice(0, k), b.slice(0, Math.max(0, k - a.length))]);
      await wait(17);
      if (run.current !== mine) return;
    }
    for (const next of [2, 3, 4]) {
      setStage(next);
      if (next < 4) await wait(650);
      if (run.current !== mine) return;
    }
  }

  // Runs once by itself, the first time the machine is on screen.
  const first = useRef(build);
  useEffect(() => {
    if (!box.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    const o = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      o.disconnect();
      timer = setTimeout(() => { if (run.current === 0) first.current(); }, 1400);
    }, { threshold: 0.4 });
    o.observe(box.current);
    return () => { o.disconnect(); clearTimeout(timer); };
  }, []);

  function moveKnob(e: PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const steps = Math.round((e.clientX - d.x) / 42);
    if (steps) d.moved = true;
    if (d.moved) setLength(Math.max(0, Math.min(2, d.from + steps)));
  }

  const done = stage === 4;
  return (
    <div ref={box} className={styles.machine}>
      <div className={styles.screen}>
        <div>
          {done ? (
            <>
              <LoopVideo key={product.id} name={product.id} className={styles.fill} />
              {captions && <p className={styles.caption}>{product.caption}</p>}
              {music && <span className={styles.bars} aria-hidden="true"><i /><i /><i /><i /></span>}
            </>
          ) : (
            <div className={styles.output}>
              <p><b>{stage ? "Hook" : "Showing"}</b>{stage ? typed[0] : product.name}</p>
              {(!stage || typed[1]) && <p><b>{stage ? "Shot" : "Next"}</b>{stage ? typed[1] : "Press Build it"}</p>}
            </div>
          )}
        </div>
      </div>
      <div className={styles.controls}>
        <div>
          <p className={styles.label} id="showing">What are you showing?</p>
          <div className={styles.keys} role="group" aria-labelledby="showing">
            {PRODUCTS.map((p, i) => (
              <button key={p.id} type="button" aria-label={p.name} aria-pressed={i === at} onClick={() => pick(i)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- small, already sized */}
                <img src={`/home/p-${p.id}.webp`} alt="" />
              </button>
            ))}
          </div>
        </div>
        <div className={styles.dials}>
          <div>
            <p className={styles.label}>Length: {LENGTHS[length].label}</p>
            <button
              type="button"
              className={styles.knob}
              aria-label={`Length, ${LENGTHS[length].label}. Change it`}
              onPointerDown={(e) => { drag.current = { x: e.clientX, from: length, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
              onPointerMove={moveKnob}
              onPointerCancel={() => { drag.current = null; }}
              onClick={() => { if (!drag.current?.moved) setLength((length + 1) % 3); drag.current = null; }}
            >
              <i style={{ rotate: `${LENGTHS[length].turn}deg` }} />
            </button>
          </div>
          <div className={styles.switches}>
            <button type="button" role="switch" aria-checked={captions} onClick={() => setCaptions(!captions)}>Captions<i /></button>
            <button type="button" role="switch" aria-checked={music} onClick={() => setMusic(!music)}>Music<i /></button>
          </div>
        </div>
        <button type="button" className={styles.big} onClick={build}>
          {LABELS[stage]}
          <span aria-hidden="true">{[2, 3, 4].map((n) => <i key={n} data-on={stage >= n} />)}</span>
        </button>
      </div>
    </div>
  );
}
