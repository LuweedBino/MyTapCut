"use client";

import { useState } from "react";
import styles from "./home.module.css";

const FEATURES = [
  { pic: "bubble", name: "Auto captions", text: "Your words show up on screen as you say them." },
  { pic: "clapper", name: "B-roll builder", text: "Give it a pile of clips. It finds the story and cuts them to the beat." },
  { pic: "ringlight", name: "Fix it for me", text: "One tap cuts the pauses, cleans the sound and fits your phone clip to the frame." },
  { pic: "note", name: "Free music", text: "Pick a mood, press Use, and it fits your video. No licence worries." },
  { pic: "headphones", name: "Sound effects", text: "50 pops, dings and whooshes, ready to drop in." },
  { pic: "mic", name: "Voice studio", text: "Take out background noise, then sound like a podcast, a radio host or a robot." },
  { pic: "creator", name: "Cut-outs", text: "Lose the messy room behind you. No green screen needed." },
  { pic: "play", name: "Media Vault", text: "Your clips, music and finished videos, kept in one private place." },
];

/** The other features: press a key and the display says what it does. */
export function Keypad() {
  const [at, setAt] = useState(0);
  return (
    <div className={styles.kit}>
      <div className={styles.pad8}>
        {FEATURES.map((f, i) => (
          <button key={f.name} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small, already sized */}
            <span><img src={`/home/p-${f.pic}.webp`} alt="" loading="lazy" data-tall={f.pic === "creator"} /></span>
            {f.name}
          </button>
        ))}
      </div>
      <div className={styles.display} aria-live="polite">
        <b>{FEATURES[at].name}</b>
        <p>{FEATURES[at].text}</p>
      </div>
    </div>
  );
}
