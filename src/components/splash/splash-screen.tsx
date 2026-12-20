import type { CSSProperties } from "react";
import styles from "./splash-screen.module.css";

const BYLINE = "by lavanya";

/**
 * Opening splash for CRIMSON by Lavanya.
 *
 * The timeline is pure CSS (see splash-screen.module.css), so the splash is
 * part of the first HTML paint, does not wait for JavaScript, and cannot
 * hydrate into a flash of the site underneath. It is decorative: it is hidden
 * from assistive tech, does not block pointer events once it has faded, and
 * leaves the layout when its exit animation finishes.
 */
export function SplashScreen() {
  return (
    <div className={styles.splash} aria-hidden="true">
      <div className={styles.veil} />
      <div className={styles.ambient} />
      <div className={styles.grain} />

      <div className={styles.lockup}>
        <p className={styles.wordmark}>crimson</p>
        <p className={styles.byline}>
          {BYLINE.split("").map((letter, index) => (
            <span
              key={index}
              className={styles.char}
              style={{ "--i": index } as CSSProperties}
            >
              {letter === " " ? "\u00A0" : letter}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
