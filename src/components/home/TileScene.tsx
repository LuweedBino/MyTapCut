"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./home.module.css";

/** The 3D tiles behind the homepage's first words. They load after the page, and the icon stands in where 3D isn't available. */
export function TileScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [plain, setPlain] = useState(false);
  useEffect(() => {
    let stop: (() => void) | null = null, gone = false;
    import("./tiles")
      .then(({ startTiles }) => {
        const el = canvas.current, track = el?.closest<HTMLElement>("[data-tiles-track]");
        if (gone || !el || !track) return;
        stop = startTiles(el, track, getComputedStyle(track.querySelector("h1") ?? track).fontFamily);
        if (!stop) setPlain(true);
      })
      .catch(() => { if (!gone) setPlain(true); });
    return () => { gone = true; stop?.(); };
  }, []);
  return (
    <div className={styles.view}>
      <canvas ref={canvas} aria-hidden className={styles.canvas} hidden={plain} />
      {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG */}
      {plain && <img src="/icons/mytapcut.svg" alt="" className={styles.standIn} />}
    </div>
  );
}
