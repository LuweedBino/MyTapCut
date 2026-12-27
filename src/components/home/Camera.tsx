"use client";

import { useReducer } from "react";
import { LoopVideo } from "./LoopVideo";
import { clock, countdown, useTicker } from "./useTicker";
import styles from "./home.module.css";

const SHOTS = [
  { clip: "take-1", tag: "Hook", shot: "Dab it on, nice and close", say: "My whole morning routine is two drops.", secs: 4 },
  { clip: "take-2", tag: "Problem", shot: "Step back to the mirror", say: "I used to skip skin care because I was always late.", secs: 5 },
  { clip: "take-3", tag: "Solution", shot: "Pat it in, right up close", say: "Now I dab it on, pat it in, and I’m out the door.", secs: 5 },
];
const TOTAL = SHOTS.reduce((n, s) => n + s.secs, 0);
const LONGEST = 20; // a forgotten recording stops itself

type State = { at: number; phase: "ready" | "count" | "rec"; t: number; filmed: (number | null)[] };
type Action = { do: "shutter" } | { do: "pick"; at: number } | { do: "tick"; dt: number };
const START: State = { at: 0, phase: "ready", t: 0, filmed: SHOTS.map(() => null) };

function save(s: State): State {
  const filmed = s.filmed.map((f, i) => (i === s.at ? s.t : f)), next = filmed.findIndex((f) => f === null);
  return { at: next < 0 ? s.at : next, phase: "ready", t: 0, filmed };
}
function step(s: State, a: Action): State {
  if (a.do === "pick") return s.phase === "ready" ? { ...s, at: a.at } : s;
  if (a.do === "shutter") return s.phase === "ready" ? { ...s, phase: "count", t: 0 } : s.phase === "count" ? { ...s, phase: "ready", t: 0 } : save(s);
  const t = s.t + a.dt;
  if (s.phase === "count") return countdown(t) ? { ...s, t } : { ...s, phase: "rec", t: 0 };
  return t > LONGEST ? save({ ...s, t }) : { ...s, t };
}

/** Try-out of the shot list and the in-app camera (video-agent.js, video-camera.js) on three example clips. The visitor's camera is never used. */
export function Camera() {
  const [s, act] = useReducer(step, START);
  useTicker(s.phase !== "ready", (dt) => act({ do: "tick", dt }));
  const shot = SHOTS[s.at], left = shot.secs - s.t, enough = s.phase === "rec" && left <= 0;
  const got = SHOTS.reduce((n, x, i) => n + Math.min(x.secs, s.filmed[i] ?? 0), 0);
  const count = s.filmed.filter((f) => f !== null).length;
  const shutter = s.phase === "ready" ? (s.filmed[s.at] === null ? "Start filming" : "Film this shot again") : s.phase === "count" ? "Cancel" : "Stop filming";
  return (
    <div className={styles.film}>
      <div className={styles.viewfinder}>
        <div>
          <LoopVideo key={shot.clip} name={shot.clip} className={styles.fill} />
          <div className={styles.shot}>
            <small>Scene {s.at + 1} of {SHOTS.length}, about {shot.secs} s</small>
            <b>{shot.shot}</b>
            <q>{shot.say}</q>
          </div>
          {s.phase === "count" && <div className={styles.count} data-go={countdown(s.t) === "GO"} aria-hidden="true">{countdown(s.t)}</div>}
          {s.phase === "rec" && (
            <>
              <div className={styles.timer} data-ok={enough}><i />{clock(s.t)}</div>
              <div className={styles.ring} data-ok={enough} style={{ backgroundImage: enough ? undefined : `conic-gradient(#fbbf24 ${(s.t / shot.secs) * 360}deg, #ffffff55 0)` }}><b>{enough ? "✓" : Math.ceil(left)}</b></div>
              <div className={styles.keep} data-ok={enough}>{enough ? "Done! Tap stop" : "Keep recording…"}</div>
            </>
          )}
          <button type="button" className={styles.shutter} data-rec={s.phase !== "ready"} data-ok={enough} aria-label={shutter} onClick={() => act({ do: "shutter" })}><i /></button>
        </div>
      </div>
      <div className={styles.shotlist}>
        <div className={styles.meter}>
          <p><b>Whole video</b><span>{Math.round(got)} of {TOTAL} s</span></p>
          <div><i style={{ width: `${(got / TOTAL) * 100}%` }} /></div>
        </div>
        {SHOTS.map((x, i) => (
          <button key={x.clip} type="button" aria-pressed={i === s.at} disabled={s.phase !== "ready"} onClick={() => act({ do: "pick", at: i })}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small, already sized */}
            <img src={`/home/${x.clip}.webp`} alt="" loading="lazy" data-filmed={s.filmed[i] !== null} />
            <span><small>{i + 1}. {x.tag}</small><b>{x.shot}</b><em data-ok={s.filmed[i] !== null}>{s.filmed[i] === null ? `About ${x.secs} seconds` : `✓ ${s.filmed[i]!.toFixed(1)} s filmed`}</em></span>
          </button>
        ))}
        <p className={styles.status} role="status">
          {s.phase !== "ready" ? (enough ? "That’s enough. Tap the green button." : "Hold steady…") : count === SHOTS.length ? "All filmed. The extra bits get trimmed for you." : count ? "Got it. On to the next shot." : "Tap the red button to try it. Your own camera stays off."}
        </p>
      </div>
    </div>
  );
}
