import Link from "next/link";
import { Anybody, Instrument_Sans } from "next/font/google";
import { getCreator } from "@/lib/auth";
import { InstallApp } from "@/components/InstallApp";
import { TileScene } from "@/components/home/TileScene";
import styles from "@/components/home/home.module.css";

const wide = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-wide" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });

const STEPS = [
  { title: "Start with one idea", text: "Type a few words. The AI writes the whole script and tells you what to film." },
  { title: "Pick your hooks", text: "Tap the openings you like. Record your voice once and it’s split up for you." },
  { title: "Press build once", text: "All three come out with captions, music and sound effects already in place." },
];
const HOOKS = ["I was today years old when I learned this cup exists", "Stop letting your iced coffee go watery", "My coffee sat in the car for hours. Look at the ice."];
const FEATURES = [
  { title: "B-roll builder", text: "Drop in your clips. AI sorts them into a story and cuts them to the beat." },
  { title: "Auto captions", text: "Word-by-word captions made right in your browser, with styles and highlights." },
  { title: "Magic tools", text: "Transitions, speed curves, green screen, masks, and cutting people out with no green screen." },
  { title: "Free music and sound effects", text: "Beats and sound effects you can use free, with no licence worries." },
  { title: "Media Vault", text: "Keep your clips, music and finished videos in one private place." },
  { title: "Works everywhere", text: "Phone, tablet or computer. Use it in your browser or install it like an app." },
];
const SCREENS = ["About", "Story", "Script", "Voice", "Footage", "Text and effects", "Build"];

export default async function Home() {
  const signedIn = !!(await getCreator());
  const start = signedIn ? "/dashboard/studio" : "/signup";
  return (
    <main className={`${wide.variable} ${body.variable} ${styles.page}`}>
      <header className={`${styles.top} ${styles.pad}`}>
        <span className={styles.logo}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG */}
          <img src="/icons/mytapcut.svg" alt="" />
          MyTapCut
        </span>
        <Link href={signedIn ? start : "/login"} className={styles.signIn}>{signedIn ? "Open editor" : "Sign in"}</Link>
      </header>

      <div data-tiles-track>
        <TileScene />
        <div className={styles.steps}>
          <section className={`${styles.step} ${styles.pad}`}>
            <div className={styles.row}>
              <h1 className={styles.title}>Make one video, get three</h1>
              <div>
                <p>Build My Video With AI writes up to three different openings, then builds a finished video for each one.</p>
                <Link href={start} className={styles.go}>{signedIn ? "Open the editor" : "Make mine free"}</Link>
              </div>
            </div>
          </section>
          {STEPS.map((s) => (
            <section key={s.title} className={`${styles.step} ${styles.pad}`}>
              <div className={styles.row}>
                <h2 className={styles.heading}>{s.title}</h2>
                <p>{s.text}</p>
              </div>
            </section>
          ))}
        </div>
      </div>

      <section className={`${styles.hooks} ${styles.band} ${styles.pad}`}>
        <h2 className={styles.heading}>Same video, three first lines</h2>
        <p className={styles.lead}>People decide in the first moments. Post all three and see which one makes them stay. These are examples for an iced coffee cup.</p>
        <ul>
          {HOOKS.map((h, i) => (
            <li key={h}><q>{h}</q><span>Hook {"ABC"[i]}</span></li>
          ))}
        </ul>
      </section>

      <section className={`${styles.more} ${styles.band} ${styles.pad}`}>
        <h2 className={styles.heading}>And a whole video editor</h2>
        <dl>
          {FEATURES.map((f) => (
            <div key={f.title}><dt>{f.title}</dt><dd>{f.text}</dd></div>
          ))}
        </dl>
      </section>

      <section className={`${styles.easy} ${styles.band} ${styles.pad}`}>
        <h2 className={styles.heading}>It walks you through it</h2>
        <ol>{SCREENS.map((s) => <li key={s} className={styles.stage}>{s}</li>)}</ol>
        <p className={styles.lead}>Seven short screens, one thing to do on each. Stop any time and your words are still there when you come back.</p>
        <div className={styles.buttons}>
          <Link href={start} className={styles.go}>{signedIn ? "Open the editor" : "Start editing free"}</Link>
          <InstallApp className={styles.install} />
        </div>
      </section>

      <footer className={styles.foot}>© {new Date().getFullYear()} MyTapCut</footer>
    </main>
  );
}
