"use client";

import { useEffect, useReducer, useRef } from "react";
import { clock, countdown, useTicker } from "./useTicker";
import styles from "./home.module.css";

const LINES = [
  { tag: "Hook", text: "My whole morning routine is two drops.", secs: 3 },
  { tag: "Problem", text: "I used to skip skin care because I was always late.", secs: 3.5 },
  { tag: "Solution", text: "This one is light, not sticky, and takes seconds.", secs: 3.5 },
  { tag: "Call to action", text: "It’s at the link if you want to try it.", secs: 2.5 },
];
// Each word gets a share of its line's time by its length, like the real teleprompter.
const WORDS = LINES.map(({ text }) => {
  const words = text.split(" "), all = words.reduce((n, w) => n + w.length + 2, 0);
  let n = 0;
  return words.map((word) => ({ word, end: (n += word.length + 2) / all }));
});

type State = { phase: "ready" | "count" | "rec" | "done"; held: boolean; secs: number[]; t: number; line: number; inLine: number };
type Action = { do: "record" } | { do: "hold" } | { do: "next" } | { do: "stop" } | { do: "tick"; dt: number } | { do: "length"; line: number; by: number };
const START: State = { phase: "ready", held: false, secs: LINES.map((l) => l.secs), t: 0, line: 0, inLine: 0 };

function step(s: State, a: Action): State {
  if (a.do === "record") return { ...START, secs: s.secs, phase: "count" };
  if (a.do === "hold") return { ...s, held: !s.held };
  if (a.do === "stop") return s.phase === "rec" ? { ...s, phase: "done", held: false } : { ...START, secs: s.secs };
  if (a.do === "length") return { ...s, secs: s.secs.map((n, i) => (i === a.line ? Math.max(1, Math.min(10, n + a.by)) : n)) };
  if (a.do === "next") return s.line === LINES.length - 1 ? { ...s, phase: "done", held: false } : { ...s, line: s.line + 1, inLine: 0, held: false };
  if (s.phase === "count") return countdown(s.t + a.dt) ? { ...s, t: s.t + a.dt } : { ...s, phase: "rec", t: 0 };
  const now = { ...s, t: s.t + a.dt, inLine: s.inLine + a.dt };
  if (now.inLine < s.secs[s.line]) return now;
  return s.line === LINES.length - 1 ? { ...now, phase: "done" } : { ...now, line: s.line + 1, inLine: 0 };
}

/** Try-out of the teleprompter (vendor/tapshop-studio/video-voiceover.js). It looks and moves like the real one; the microphone is never used. */
export function Prompter() {
  const [s, act] = useReducer(step, START);
  const script = useRef<HTMLOListElement>(null);
  const going = s.phase === "count" || s.phase === "rec";
  useTicker(going && !s.held, (dt) => act({ do: "tick", dt }));

  useEffect(() => {
    const box = script.current, line = box?.children[s.line] as HTMLElement | undefined;
    if (!box || !line) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: Math.max(0, line.offsetTop - box.clientHeight * 0.16), behavior: still ? "auto" : "smooth" });
  }, [s.line]);

  const said = s.inLine / s.secs[s.line];
  const status = s.held ? "Paused. Tap the script to carry on."
    : s.phase === "count" ? "Get ready…"
    : s.phase === "rec" ? "Read the lit-up words. Tap the script to pause."
    : s.phase === "done" ? "That’s your voiceover. In the app you’d listen back, or go again."
    : "Tap Record and read along. Just a try-out, nothing gets recorded.";
  return (
    <div className={styles.device}>
      <div className={styles.prompter} data-phase={s.phase}>
        <ol ref={script}>
          {LINES.map((l, i) => {
            const now = i === s.line && s.phase !== "done";
            return (
              <li key={l.tag} data-now={now}>
                <div className={styles.tag}>
                  {l.tag}
                  <span data-hidden={going}>
                    <button type="button" aria-label={`Make the ${l.tag} line shorter`} onClick={() => act({ do: "length", line: i, by: -0.5 })}><i>−</i></button>
                    <b>{s.secs[i]} s</b>
                    <button type="button" aria-label={`Make the ${l.tag} line longer`} onClick={() => act({ do: "length", line: i, by: 0.5 })}><i>+</i></button>
                  </span>
                </div>
                <p>
                  {WORDS[i].map(({ word, end }, k) => {
                    const from = k ? WORDS[i][k - 1].end : 0;
                    const look = !now || s.phase !== "rec" ? undefined : said >= end ? "said" : said >= from ? "now" : "next";
                    return <span key={k}><span data-look={look}>{word}</span> </span>;
                  })}
                </p>
                {now && s.phase === "rec" && <small><b>{Math.ceil(s.secs[i] - s.inLine)}s left</b> Follow the green underline.</small>}
              </li>
            );
          })}
        </ol>
        {going && <button type="button" className={styles.tapzone} aria-label={s.held ? "Carry on recording" : "Pause recording"} onClick={() => act({ do: "hold" })} />}
        {s.phase === "count" && <div className={styles.count} data-go={countdown(s.t) === "GO"} aria-hidden="true">{countdown(s.t)}</div>}
        {s.held && <div className={styles.paused} aria-hidden="true">Paused</div>}
        {s.phase === "rec" && <div className={styles.rec} data-held={s.held}><i />REC {clock(s.t)}</div>}
        {s.phase === "done" && <div className={styles.take}><b>✓ {s.t.toFixed(1)} s recorded</b></div>}
      </div>
      <p className={styles.status} role="status">{status}</p>
      <div className={styles.deck}>
        {going ? (
          <>
            <button type="button" className={styles.soft} disabled={s.phase !== "rec"} onClick={() => act({ do: "next" })}>Next line</button>
            <button type="button" className={styles.soft} onClick={() => act({ do: "stop" })}><i className={styles.stopDot} />Stop</button>
          </>
        ) : (
          <button type="button" className={styles.record} onClick={() => act({ do: "record" })}><i />{s.phase === "done" ? "Retake" : "Record"}</button>
        )}
      </div>
    </div>
  );
}
