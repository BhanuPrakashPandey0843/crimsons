import type { CSSProperties } from "react";
import styles from "./home.module.css";

const HEADLINE = ["The collection ", "is being ", "prepared."];

export default function Home() {
  return (
    <div className={styles.home}>
      <div className={styles.grain} aria-hidden="true" />

      <header className={styles.header}>
        <p className={styles.wordmark}>crimson</p>
        <p className={styles.byline}>by lavanya</p>
      </header>

      <main className={styles.main}>
        <h1 className={styles.headline}>
          {HEADLINE.map((line, index) => (
            <span key={line} className={styles.line}>
              <span
                className={styles.lineInner}
                style={{ "--i": index } as CSSProperties}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>
      </main>

      <footer className={styles.footer}>
        <p>© 2026</p>
      </footer>
    </div>
  );
}
