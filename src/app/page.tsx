import type { ReactNode } from "react";
import type { Viewport } from "next";
import Link from "next/link";
import { Nunito } from "next/font/google";
import { getCreator } from "@/lib/auth";
import { InstallApp } from "@/components/InstallApp";
import { Camera } from "@/components/home/Camera";
import { Finished } from "@/components/home/Finished";
import { Keypad } from "@/components/home/Keypad";
import { Machine } from "@/components/home/Machine";
import { Prompter } from "@/components/home/Prompter";
import styles from "@/components/home/home.module.css";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-soft" });

export const viewport: Viewport = { themeColor: "#f1d8dc" };

/** A real screenshot of one step of Build My Video With AI. */
function Shot({ name, alt }: { name: string; alt: string }) {
  return (
    <div className={styles.shotframe}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img src={`/home/app-${name}.webp`} alt={alt} width={780} height={1518} loading="lazy" />
    </div>
  );
}

function Step({ n, name, title, children }: { n: number; name: string; title: string; children: ReactNode }) {
  return (
    <div className={styles.words}>
      <p className={styles.stepname}><i>{n}</i>{name}</p>
      <h3>{title}</h3>
      {children}
    </div>
  );
}

export default async function Home() {
  const signedIn = !!(await getCreator());
  const start = signedIn ? "/dashboard/studio" : "/signup";
  return (
    <main className={`${nunito.variable} ${styles.page}`}>
      <header className={`${styles.top} ${styles.pad}`}>
        <span className={styles.logo}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the app icon */}
          <img src="/icons/icon-192.png" alt="" width={36} height={36} />
          MyTapCut
        </span>
        <Link href={signedIn ? start : "/login"} className={styles.signIn}>{signedIn ? "Open editor" : "Sign in"}</Link>
      </header>

      <section className={`${styles.hero} ${styles.pad}`}>
        <div>
          <h1>Press the big button</h1>
          <p>That’s how making a video should feel. New to this, or just short on time? Build My Video With AI does the hard bits with you.</p>
          <Link href={start} className={styles.go}>{signedIn ? "Open the editor" : "Make mine free"}</Link>
        </div>
        <Machine />
      </section>

      <section className={`${styles.section} ${styles.pad}`}>
        <h2>It walks you through all seven steps</h2>
        <p className={styles.lead}>Build My Video With AI goes one screen at a time, from “I have a thing to show” to a finished video. No experience needed.</p>

        <ol className={styles.steps}>
          <li className={styles.card}>
            <Shot name="about" alt="The About screen, with the product name, its key benefits and where the video will be posted" />
            <Step n={1} name="About" title="Say what you’re showing"><p>Its name, what’s good about it, and where you’ll post. That’s all the homework.</p></Step>
          </li>
          <li className={styles.card}>
            <Shot name="story" alt="The Story screen, with Pick for me and ready-made stories such as 3 Reasons Why" />
            <Step n={2} name="Story" title="Pick a story"><p>There are 24, like before and after, or 3 reasons why. Not sure? Tap Pick for me.</p></Step>
          </li>
          <li className={styles.card}>
            <Shot name="script" alt="The Script screen, with a script the AI wrote, split into scenes" />
            <Step n={3} name="Script" title="Get your script"><p>AI writes every line, scene by scene. Change any word, or ask for a funnier one.</p></Step>
          </li>

          <li className={styles.feature}>
            <Step n={4} name="Voice" title="Read it off the teleprompter">
              <p>Nothing to memorise. You get a 3, 2, 1, then each word lights up when it’s time to say it.</p>
            </Step>
            <Prompter />
            <ul>
              <li>Tap to pause. Retake as often as you like.</li>
              <li>Clean up background noise when you’re done.</li>
              <li>On a computer? Scan a code and record on your phone.</li>
              <li>Don’t want to talk? Go with words on screen only.</li>
            </ul>
          </li>

          <li className={`${styles.feature} ${styles.flip}`}>
            <Step n={5} name="Footage" title="Film one shot at a time">
              <p>It tells you what to film, keeps your line on screen, and counts down until you have enough.</p>
            </Step>
            <Camera />
            <ul>
              <li>A green light tells you when to stop.</li>
              <li>Don’t like one? Retake just that shot.</li>
              <li>On a computer? Use your webcam, or scan a code and film on your phone.</li>
            </ul>
          </li>

          <li className={styles.card}>
            <Shot name="parts" alt="The Text and effects screen, with words, look, animation and sound effect for each scene" />
            <Step n={6} name="Text + FX" title="Add words and sounds"><p>Every scene can have words on screen, a move and a sound effect. Or tap Pick for me and it’s done.</p></Step>
          </li>
          <li className={`${styles.card} ${styles.wide}`}>
            <div className={styles.pair}>
              <Shot name="build" alt="The Build screen, listing what goes into the video, with the Build my video button" />
              <Finished />
            </div>
            <Step n={7} name="Build" title="Press build"><p>Your clips are cut to fit your voice, with captions and music in place. Then change anything you like in the editor.</p></Step>
          </li>
        </ol>
      </section>

      <section className={`${styles.section} ${styles.pad}`}>
        <h2>More good buttons</h2>
        <p className={styles.lead}>There’s a whole video editor behind it. Press one to see what it does.</p>
        <Keypad />
      </section>

      <section className={`${styles.last} ${styles.pad}`}>
        <h2>One more button</h2>
        <Link href={start} className={styles.start}>{signedIn ? "Open" : "Start"}</Link>
        <p>Works on your phone, tablet or computer, right in the browser.</p>
        <InstallApp className={styles.install} />
      </section>

      <footer className={styles.foot}>© {new Date().getFullYear()} MyTapCut</footer>
    </main>
  );
}
