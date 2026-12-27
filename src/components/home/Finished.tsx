"use client";

import { ProductVideo } from "./ProductVideo";
import styles from "./home.module.css";

const WORDS = ["My morning routine", "Always late", "Dab, dab, dab", "Out the door"];

/** The example's finished video: the clips from the filming step cut together, playing on a loop while it's on screen. */
export function Finished() {
  return (
    <div className={styles.finished} role="img" aria-label="The finished example video, with captions that change style on every shot">
      <ProductVideo name="finished" words={WORDS} look={0} captions playing lazy />
      <span className={styles.bars}><i /><i /><i /><i /></span>
    </div>
  );
}
