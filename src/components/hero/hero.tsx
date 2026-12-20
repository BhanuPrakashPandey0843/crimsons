import type { CSSProperties, ReactNode } from "react";
import { Cover } from "@/components/art/covers";
import { ThreadField } from "./thread-field";
import styles from "./hero.module.css";

const WORDMARK = "crimson";

/** The contents of the shop, set like the index of a book. */
const INDEX = [
  { no: "01", label: "diaries" },
  { no: "02", label: "books" },
  { no: "03", label: "art" },
  { no: "04", label: "desk things" },
] as const;

function Line({ index, children }: { index: number; children: ReactNode }) {
  return (
    <span className={styles.line}>
      <span className={styles.lineInner} style={{ "--i": index } as CSSProperties}>
        {children}
      </span>
    </span>
  );
}

/** A disc with text running around its edge: the "drop" sticker. */
function Badge() {
  return (
    <div className={styles.badge} aria-hidden="true">
      <svg className={styles.badgeRing} viewBox="0 0 200 200">
        <defs>
          <path id="hero-badge-ring" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" />
        </defs>
        <text>
          <textPath href="#hero-badge-ring" textLength={460} lengthAdjust="spacing">
            diaries, books, art, drop 01,
          </textPath>
        </text>
      </svg>
      <span className={styles.badgeCore}>2026</span>
    </div>
  );
}

/**
 * Three pieces from the shelf, fanned out like objects set down on a desk.
 * Each rises into place after the splash clears, draws itself, then drifts
 * very slowly. Decorative: the headline and index carry the meaning.
 */
function Desk() {
  return (
    <div className={styles.stack} aria-hidden="true">
      <div className={`${styles.piece} ${styles.book}`} style={{ "--i": 0 } as CSSProperties}>
        <div className={styles.float}>
          <Cover kind="book" drawn />
        </div>
      </div>
      <div className={`${styles.piece} ${styles.diary}`} style={{ "--i": 1 } as CSSProperties}>
        <div className={styles.float}>
          <Cover kind="diary" drawn />
        </div>
      </div>
      <div className={`${styles.piece} ${styles.print}`} style={{ "--i": 2 } as CSSProperties}>
        <div className={styles.float}>
          <Cover kind="print" drawn />
        </div>
      </div>
      <Badge />
    </div>
  );
}

/**
 * Opening hero on a premium white ground. The splash (crimson) dissolves away
 * to reveal it, so everything here waits for the splash to clear. Copy is
 * placeholder until Lavanya's channel details are confirmed.
 */
export function Hero() {
  return (
    <section className={styles.hero} data-tone="light" aria-labelledby="hero-title">
      <ThreadField className={styles.field} />

      <div className={styles.content}>
        <div className={styles.grid}>
          <div className={styles.copy}>
            <h1 id="hero-title" className={styles.headline}>
              <Line index={0}>books, diaries</Line>
              <Line index={1}>and art made</Line>
              <Line index={2}>
                <em className={styles.accent}>slowly.</em>
              </Line>
            </h1>

            <p className={styles.lede}>
              crimson is the shop of Lavanya, the YouTuber behind the channel. Every book, diary
              and print is made with the same patience as her videos: unhurried, precise, and
              meant to be kept.
            </p>

            <div className={styles.actions}>
              <a className={styles.primary} href="#edition">
                Shop the edition
              </a>
              <a className={styles.secondary} href="#lavanya">
                Meet Lavanya
              </a>
            </div>
          </div>

          <Desk />
        </div>

        <ol className={styles.index} aria-label="In the shop">
          {INDEX.map((item, index) => (
            <li
              key={item.no}
              className={styles.indexItem}
              style={{ "--i": index } as CSSProperties}
            >
              <a className={styles.indexLink} href="#edition">
                <span className={styles.indexNo}>{item.no}</span>
                <span className={styles.indexLabel}>{item.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>

      <p className={styles.giant} aria-hidden="true">
        {WORDMARK.split("").map((letter, index) => (
          <span
            key={`${letter}-${index}`}
            className={styles.letter}
            style={{ "--i": index } as CSSProperties}
          >
            {letter}
          </span>
        ))}
      </p>
    </section>
  );
}
