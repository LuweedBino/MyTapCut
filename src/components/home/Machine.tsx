"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ProductVideo } from "./ProductVideo";
import styles from "./home.module.css";

// Each clip in /home/v-<id>.mp4 is four shots of two seconds; `captions` has one line per shot.
// Real people are in them, so the words never say what a product does.
const PRODUCTS = [
  { id: "serum", name: "Skin care", short: "Skin", shot: "Hold it close to the camera.", captions: ["Come get ready with me", "Mirror check first", "Tap, tap, tap", "Okay, now coffee"] },
  { id: "coffee", name: "Iced coffee", short: "Coffee", shot: "Pour slowly so the layers show.", captions: ["Start with way too much ice", "Now the good part", "Look at that swirl", "First sip. Finally"] },
  { id: "headphones", name: "Headphones", short: "Audio", shot: "Pick them up, then put them on.", captions: ["Long day? Same", "Okay, putting these on", "This song, every time", "Do not disturb"] },
  { id: "lipstick", name: "Make-up", short: "Lips", shot: "Twist it open, right up close.", captions: ["New shade day", "Start in the middle", "Then fill in the rest", "Ready before the bus"] },
  { id: "candle", name: "Candle", short: "Candle", shot: "Light it in the dark.", captions: ["Phone down, lights off", "Watch it for a second", "Warm hands", "Staying in tonight"] },
];
const LENGTHS = [{ label: "15 s", turn: -70 }, { label: "30 s", turn: 0 }, { label: "60 s", turn: 70 }];
const LABELS = ["Build it", "Writing", "Cutting", "Adding music", "Build again"];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The toy video machine at the top: pick a product, tap the big button, and a small video gets "built". */
export function Machine() {
  const [at, setAt] = useState(0);
  const [stage, setStage] = useState(0); // an index in LABELS
  const [typed, setTyped] = useState(["", ""]);
  const [length, setLength] = useState(0);
  const [captions, setCaptions] = useState(true);
  const [music, setMusic] = useState(true);
  const [nudge, setNudge] = useState(-1); // which control is showing it can be tapped
  const [touched, setTouched] = useState(false);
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
    const still = calm();
    const [a, b] = [PRODUCTS[at].captions[0], PRODUCTS[at].shot];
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

  // On small phones the big button can be tapped with the video off the top of the screen, so bring it back into view.
  function tapBuild() {
    if (box.current && box.current.getBoundingClientRect().top < -60) box.current.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
    build();
  }

  // Runs once by itself, the first time the machine is on screen.
  const first = useRef(build);
  useEffect(() => {
    if (!box.current || calm()) return;
    let timer: ReturnType<typeof setTimeout>;
    const o = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      o.disconnect();
      timer = setTimeout(() => { if (run.current === 0) first.current(); }, 1400);
    }, { threshold: 0.4 });
    o.observe(box.current);
    return () => { o.disconnect(); clearTimeout(timer); };
  }, []);

  // Until someone taps it, the controls take turns showing a tap: the products, the dial, the switches, the big button.
  const done = stage === 4;
  useEffect(() => {
    if (touched || !done || calm()) return;
    let n = -1;
    const timer = setInterval(() => setNudge(++n % 11), 700);
    return () => { clearInterval(timer); setNudge(-1); };
  }, [touched, done]);

  function moveKnob(e: PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const steps = Math.round((e.clientX - d.x) / 42);
    if (steps) d.moved = true;
    if (d.moved) setLength(Math.max(0, Math.min(2, d.from + steps)));
  }

  return (
    <div ref={box} className={styles.machine} onPointerDown={() => setTouched(true)}>
      <div className={styles.screen}>
        <div>
          {stage > 0 && <ProductVideo key={product.id} name={product.id} words={product.captions} look={at} captions={captions} playing={done} />}
          {done ? (
            <>
              <span className={styles.chip}>{LENGTHS[length].label}</span>
              {music && <span className={styles.bars} aria-hidden="true"><i /><i /><i /><i /></span>}
            </>
          ) : (
            <div className={styles.output}>
              {/* eslint-disable-next-line @next/next/no-img-element -- small, already sized */}
              {!stage && <img src={`/home/p-${product.id}.webp`} alt="" />}
              <p><b>{stage ? "Hook" : "Showing"}</b>{stage ? typed[0] : product.name}</p>
              {(!stage || typed[1]) && <p><b>{stage ? "Shot" : "Next"}</b>{stage ? typed[1] : "Tap Build it"}</p>}
            </div>
          )}
        </div>
      </div>
      <div className={styles.controls}>
        <div>
          <p className={styles.label} id="showing">What are you showing? Tap one</p>
          <div className={styles.keys} role="group" aria-labelledby="showing">
            {PRODUCTS.map((p, i) => (
              <button key={p.id} type="button" aria-label={p.name} aria-pressed={i === at} data-nudge={nudge === i} onClick={() => pick(i)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- small, already sized */}
                <span><img src={`/home/p-${p.id}.webp`} alt="" /></span>
                {p.short}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.dials}>
          <div>
            <p className={styles.label}>Turn for length</p>
            <button
              type="button"
              className={styles.knob}
              data-nudge={nudge === 5}
              aria-label={`Length, ${LENGTHS[length].label}. Change it`}
              onPointerDown={(e) => { drag.current = { x: e.clientX, from: length, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
              onPointerMove={moveKnob}
              onPointerCancel={() => { drag.current = null; }}
              onClick={() => { if (!drag.current?.moved) setLength((length + 1) % 3); drag.current = null; }}
            >
              {LENGTHS.map((l, i) => <b key={l.label} data-on={i === length}>{l.label}</b>)}
              <i style={{ rotate: `${LENGTHS[length].turn}deg` }} />
            </button>
          </div>
          <div className={styles.switches}>
            <button type="button" role="switch" aria-checked={captions} data-nudge={nudge === 6} onClick={() => setCaptions(!captions)}>Captions<i>{captions ? "On" : "Off"}</i></button>
            <button type="button" role="switch" aria-checked={music} data-nudge={nudge === 7} onClick={() => setMusic(!music)}>Music<i>{music ? "On" : "Off"}</i></button>
          </div>
        </div>
        <button type="button" className={styles.big} data-busy={stage > 0 && !done} data-nudge={nudge === 8 || stage === 0} onClick={tapBuild}>
          {(stage === 0 || done) && (
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 14.5V6.8a1.8 1.8 0 0 1 3.6 0v4.7l4.7 1a2.4 2.4 0 0 1 1.9 2.8l-.5 2.9A4.6 4.6 0 0 1 14.2 22h-1.7a5 5 0 0 1-4-2l-3-4.2a1.7 1.7 0 0 1 2.6-2.1L9 14.5" />
              <path d="M6.2 8.7a5 5 0 1 1 9.2-.2" />
            </svg>
          )}
          {LABELS[stage]}
          {stage > 0 && !done && <span aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} data-on={stage >= n} />)}</span>}
        </button>
      </div>
    </div>
  );
}
